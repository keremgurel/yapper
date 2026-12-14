import { auth } from "@clerk/nextjs/server";
import { withProductAnalytics } from "@/lib/analytics/server";
import { canUsePremium } from "@/lib/billing/gate";
import { draftChirpyLines } from "@/lib/chirpy/draft/draft";
import { parseDraftInput } from "@/lib/chirpy/draft/input";
import { ensureUser } from "@/lib/db/users";
import {
  readBoundedJson,
  requestBodyErrorResponse,
} from "@/lib/http/bounded-body";
import {
  guardDraftSpend,
  guardProviderIngress,
} from "@/lib/provider-rate-limit";
import { surplusKey } from "@/lib/providers/surplus-key";
import { sceneModelFailureReason } from "@/lib/studio/scene/scene-model-call";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * The line each overlay picked for Chirpy opens with: the moment of the take
 * it fits and what it will show there. Not charged: it is a suggestion the
 * creator edits, a fraction of a cent, and the Mac keeps its own line on any
 * error here, so every failure is a plain status with no retry.
 */
async function trackedPOST(req: Request): Promise<Response> {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "unauthorized" }, { status: 401 });
  const ingress = await guardProviderIngress(req);
  if (ingress) return ingress;
  try {
    const input = parseDraftInput(
      await readBoundedJson(req, { maxBytes: 192 * 1024 }),
    );
    if (!input) return Response.json({ error: "bad_request" }, { status: 400 });
    await ensureUser(userId);
    // Only someone who can send the message to Chirpy gets the smarter line.
    if (!(await canUsePremium(userId)))
      return Response.json({ error: "not_entitled" }, { status: 402 });
    if (!surplusKey("chirpy"))
      return Response.json({ error: "no_provider" }, { status: 501 });
    const limited = await guardDraftSpend(userId);
    if (limited) return limited;
    return Response.json(await draftChirpyLines(input, req.signal));
  } catch (error) {
    const bounded = requestBodyErrorResponse(error);
    if (bounded) return bounded;
    console.error("[chirpy/draft] failed", {
      reason: error instanceof Error ? error.message : "unknown",
    });
    return Response.json(
      { error: sceneModelFailureReason(error) },
      { status: 502 },
    );
  }
}

export const POST = withProductAnalytics("chirpy_draft_suggested", trackedPOST);
