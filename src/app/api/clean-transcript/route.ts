import {
  recentRetakeCuts,
  rememberRetakeCuts,
  retakeKey,
} from "@/lib/studio/retake-cache";
import { surplusKey } from "@/lib/providers/surplus-key";
import { withProductAnalytics } from "@/lib/analytics/server";
import { auth } from "@clerk/nextjs/server";
import {
  preflightPaidActionOrResponse,
  refundCreditReservation,
  reservePaidActionOrResponse,
} from "@/lib/billing/actions";
import {
  numberedTranscript,
  RETAKE_PROMPT,
} from "@/lib/studio/retake-clusters";
import { clippedRetakeOpenings } from "@/lib/studio/retake-boundaries";
import { cutsFromKeptSpans } from "@/lib/studio/retake-keep-spans";
import { cutStrandedSpans } from "@/lib/studio/retake-stranded-spans";
import { keptSpansResponseFormat } from "@/lib/studio/retake-keep-schema";
import {
  retakeCompletionBudget,
  roomierCompletionBudget,
} from "@/lib/studio/retake-completion-budget";
import { measureEditRun } from "@/lib/studio/edit-run";
import { recordEditRun } from "@/lib/db/edit-runs";
import {
  guardProviderIngress,
  guardProviderSpend,
} from "@/lib/provider-rate-limit";
import {
  readBoundedJson,
  requestBodyErrorResponse,
} from "@/lib/http/bounded-body";
import { parseCleanTranscriptWords } from "@/lib/studio/clean-transcript-input";
import { fetchBoundedJson, OutboundHttpError } from "@/lib/http/outbound";

export const runtime = "nodejs";
// This is a whole-take reading job: a correction may arrive several sentences
// after the attempt it replaces. It gets five minutes, which is the deployment
// limit; on a provider stall it refunds rather than applying a partial edit.
//
// It reads the take whole. Splitting it was the obvious way to keep the wall
// clock flat, and it was wrong: a boundary has to miss every retake cluster,
// and the speaker's own silences do not mark them. Measured on a real take,
// the longest pause in the whole recording, eighteen seconds, sits in the
// middle of one — he stopped, thought, and ran the line again. Splitting there
// scored 57 lost words and 58 retakes left in, where reading it whole scored
// nothing wrong at all.
export const maxDuration = 300;
const MAX_JSON_BYTES = 256 * 1024;
const PROVIDER_TIMEOUT_MS = 280_000;
const MAX_PROVIDER_RESPONSE_BYTES = 2 * 1024 * 1024;

interface ChatCompletionResponse {
  choices?: { message?: { content?: string }; finish_reason?: string }[];
  /**
   * The gateway answers 200 and puts the provider's failure in the body. Seen
   * in production: a 503 "provider_overloaded" arriving inside an otherwise
   * ordinary looking completion with empty content.
   */
  error?: { code?: number; message?: string };
}

/** Worth asking again: the model was busy, not wrong. */
function isTransient(error: { code?: number } | undefined, answer: string) {
  if (!answer.trim()) return true;
  const code = error?.code;
  return code === 429 || code === 500 || code === 502 || code === 503;
}

const ATTEMPTS = 3;
const RETRY_PAUSE_MS = 1_500;

function isRetryableProviderFailure(error: unknown): boolean {
  if (error instanceof OutboundHttpError) {
    return error.code === "network_error" || error.code === "invalid_response";
  }
  return error instanceof Error && /^ai_(429|5\d\d)$/.test(error.message);
}

/**
 * The AI "remove mistakes" pass.
 *
 * The model is given the transcript as numbered words and answers with the word
 * ranges that survive; everything else is deleted. Nothing is matched back by
 * text, so the failure that used to define this route, a cleaned script that
 * could not be told apart from the wrong attempt at the same line, cannot
 * happen. A response that does not describe a coherent edit is refused whole.
 */
async function trackedPOST(req: Request): Promise<Response> {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "unauthorized" }, { status: 401 });
  const ingressLimited = await guardProviderIngress(req);
  if (ingressLimited) return ingressLimited;

  const key = surplusKey("editing");
  if (!key) return Response.json({ error: "no_provider" }, { status: 501 });
  const base =
    process.env.SURPLUS_API_BASE ?? "https://api.surplusintelligence.ai/v1";
  // The default is selected from repeatable, word-level scoring against a
  // hand-audited real take (docs/one-click-benchmark-review.md, Part 2): on
  // this contract it scored F1 0.986, where gemini-3.1-pro failed its own
  // contract on every run. (The 20 seconds reported there was the time to the
  // response headers. A whole answer takes about a minute.) Keep the
  // environment override for canaries, but not for an Anthropic model: the
  // gateway rejects `response_format` for those with a 400. Do not send a
  // `reasoning` parameter either: Google rejects it with a 400, and
  // `reasoning_effort` below "high" switches thinking off, which answers in
  // three seconds and cuts worse (F1 0.973 against 0.992 on a 2,892 word take).
  const model = process.env.AI_CLEAN_MODEL ?? "gemini-3.7-flash";

  let rawBody: unknown;
  try {
    rawBody = await readBoundedJson(req, { maxBytes: MAX_JSON_BYTES });
  } catch (error) {
    const response = requestBodyErrorResponse(error);
    if (response) return response;
    throw error;
  }
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const body = rawBody as Record<string, unknown>;
  if (Array.isArray(body.words) && body.words.length === 0) {
    return Response.json({ cuts: [] });
  }
  const words = parseCleanTranscriptWords(body.words);
  if (!words) return Response.json({ error: "bad_request" }, { status: 400 });

  const billing = await preflightPaidActionOrResponse(
    userId,
    "clean_transcript",
  );
  if (billing) return billing;
  const spendLimited = await guardProviderSpend(
    req,
    userId,
    "clean-transcript",
  );
  if (spendLimited) return spendLimited;
  const access = await reservePaidActionOrResponse(userId, "clean_transcript");
  if (access.response) return access.response;
  const { reservation } = access;

  const deadline = Date.now() + PROVIDER_TIMEOUT_MS;
  try {
    // Cache only provider work. Each requested edit still has its own
    // access check, credit reservation, balance and edit-run measurement.
    const cacheKey = retakeKey(userId, body.transcriptID, model, base, words);
    const deliver = async (cuts: [number, number][]) => {
      // Counted for the time-saved card on Home. A failed write never costs
      // the creator their edit.
      await recordEditRun(
        userId,
        reservation.usageId,
        measureEditRun(words, cuts),
      ).catch((error) => console.error("[clean] edit run not recorded", error));
      return Response.json({ cuts, balance: reservation.balance });
    };
    const cached = recentRetakeCuts(cacheKey);
    if (cached) return await deliver(cached);

    let answer = "";
    let boundaryFeedback = "";
    // Grows with the take, and again if an answer is cut off. See
    // retake-completion-budget.ts for the measurements behind both.
    let completionBudget = retakeCompletionBudget(words.length);
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const remaining = deadline - Date.now();
      if (remaining <= 0) throw new Error("timeout");
      const startedAt = Date.now();
      try {
        const { response, data } =
          await fetchBoundedJson<ChatCompletionResponse>(
            `${base}/chat/completions`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${key}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model,
                temperature: 0,
                max_completion_tokens: completionBudget,
                response_format: keptSpansResponseFormat(words.length),
                messages: [
                  { role: "system", content: RETAKE_PROMPT },
                  { role: "user", content: numberedTranscript(words) },
                  ...(boundaryFeedback
                    ? [
                        { role: "assistant", content: answer },
                        { role: "user", content: boundaryFeedback },
                      ]
                    : []),
                ],
              }),
            },
            {
              timeoutMs: remaining,
              maxBytes: MAX_PROVIDER_RESPONSE_BYTES,
              signal: req.signal,
            },
          );
        if (!response.ok) throw new Error(`ai_${response.status}`);
        // A cut-off answer is never read. Half a decision applied at full
        // confidence looks exactly like a successful edit that lost the ending.
        // The model ran out of room, usually while still thinking, so it is
        // asked again with more. This try used all the room it had, so the
        // next is unlikely to be quicker: when less time is left than this one
        // took, starting it would only make the creator wait for the deadline
        // to fail instead. With no more room or time, fail closed.
        if (data.choices?.[0]?.finish_reason === "length") {
          const roomier = roomierCompletionBudget(completionBudget);
          const took = Date.now() - startedAt;
          if (
            roomier === null ||
            attempt === ATTEMPTS - 1 ||
            deadline - Date.now() < took
          ) {
            throw new Error("transcript_too_long");
          }
          completionBudget = roomier;
          continue;
        }
        answer = data.choices?.[0]?.message?.content ?? "";
        if (answer.trim() && !data.error) {
          const proposed = cutsFromKeptSpans(answer, words.length);
          const clipped = proposed
            ? clippedRetakeOpenings(words, proposed)
            : [];
          if (clipped.length === 0) break;
          if (attempt === ATTEMPTS - 1) throw new Error("unsafe_take_boundary");
          boundaryFeedback = `Your edit clips the opening of a repeated phrase at these source word indices: ${clipped.join(", ")}. Each excluded word is directly attached to the retained phrase and appears in the earlier delivery of the same phrase. Recheck those take boundaries and keep the complete chosen delivery, including its opening. Return the full corrected keep list.`;
          continue;
        }
        // An overloaded model comes back in a couple of seconds, so asking again
        // costs almost nothing and usually works. What must not happen is this
        // returning as an edit with nothing in it: the editor reads no cuts as a
        // take with no retakes in it, and quietly falls back to matching text
        // locally, which is the guesswork the model is here to replace.
        if (!isTransient(data.error, answer)) {
          throw new Error(
            data.error?.code ? `ai_${data.error.code}` : "empty_answer",
          );
        }
        if (attempt === ATTEMPTS - 1) {
          throw new Error(
            data.error?.code ? `ai_${data.error.code}` : "empty_answer",
          );
        }
      } catch (error) {
        if (
          attempt === ATTEMPTS - 1 ||
          !isRetryableProviderFailure(error) ||
          deadline - Date.now() <= RETRY_PAUSE_MS
        ) {
          throw error;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_PAUSE_MS));
    }

    const proposed = cutsFromKeptSpans(answer, words.length);
    if (!proposed) {
      await refundCreditReservation(userId, reservation, "unreadable_edit");
      return Response.json({ error: "unreadable_edit" }, { status: 502 });
    }
    // The one place the model's keep list is overruled: a short sentence it
    // kept between a dropped line and that line's retake, which would play
    // before the line it was said after. See retake-stranded-spans.ts.
    const cuts = cutStrandedSpans(words, proposed);
    rememberRetakeCuts(cacheKey, cuts);
    return await deliver(cuts);
  } catch (e) {
    await refundCreditReservation(
      userId,
      reservation,
      e instanceof Error ? e.message : "ai_failed",
    );
    return Response.json(
      { error: e instanceof Error ? e.message : "ai_failed" },
      { status: 502 },
    );
  }
}

export const POST = withProductAnalytics("transcript_cleaned", trackedPOST);
