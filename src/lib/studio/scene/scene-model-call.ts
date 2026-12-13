import { fetchBoundedJson, OutboundHttpError } from "@/lib/http/outbound";
import { surplusKey, type SurplusKeyScope } from "@/lib/providers/surplus-key";

/**
 * The one place the overlay routes call Chat Completions.
 *
 * Same discipline as the other passes: bounded response, the inbound request's
 * signal so a disconnect stops provider work, a token cap, temperature 0, and
 * JSON mode. Two attempts, and only when the model was busy rather than wrong.
 * A cut-off answer fails closed: half a scene validates as a worse scene, not
 * as an error, so `finish_reason` "length" is thrown rather than parsed.
 *
 * No `reasoning` parameter is sent: Google rejects it with a 400 through the
 * gateway, and the gateway does not pass a budget on to Claude, so the models
 * decide how long to think. That thinking counts against
 * `maxCompletionTokens`; see scene-budgets.ts for what each pass needs.
 */
export interface SceneModelCall {
  model: string;
  system: string;
  /** Material that is the same on every request, such as a tool catalog, sent
   * as a second system message ahead of `user` so the provider can serve it
   * from its prompt cache instead of billing it at the full input rate. */
  reference?: string;
  /** Groups requests that share a prefix onto one cache (OpenAI models). */
  promptCacheKey?: string;
  user: string;
  /** Validated JPEG data, supplied by the native composition inspector. A
   * bare string is sent at high detail; a small still that only has to show
   * where things are can ask for low detail, which costs a fixed few tokens. */
  images?: readonly (string | SceneModelImage)[];
  maxCompletionTokens: number;
  /** Wall clock for every attempt together. */
  timeoutMs: number;
  signal?: AbortSignal;
  /** Which Surplus key pays. Overlays unless another area borrows this call. */
  keyScope?: SurplusKeyScope;
}

export interface SceneModelImage {
  jpeg: string;
  detail?: "low" | "high";
}

export interface SceneModelReply {
  content: string;
  finishReason?: string;
}

interface ChatCompletionResponse {
  choices?: { message?: { content?: string }; finish_reason?: string }[];
  usage?: {
    completion_tokens?: number;
    completion_tokens_details?: { reasoning_tokens?: number } | null;
  };
  /** The gateway answers 200 and puts the provider's failure in the body. */
  error?: { code?: number; message?: string };
}

const MAX_PROVIDER_RESPONSE_BYTES = 2 * 1024 * 1024;
const ATTEMPTS = 2;
const RETRY_PAUSE_MS = 1_000;

function isTransient(error: { code?: number } | undefined, answer: string) {
  if (!answer.trim()) return true;
  const code = error?.code;
  return code === 429 || code === 500 || code === 502 || code === 503;
}

function isRetryableProviderFailure(error: unknown): boolean {
  if (error instanceof OutboundHttpError) {
    return error.code === "network_error" || error.code === "invalid_response";
  }
  return error instanceof Error && /^ai_(429|5\d\d)$/.test(error.message);
}

/** The short reason a route or reply reports for a failed call. */
export function sceneModelFailureReason(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  if (message === "answer_truncated" || message === "timeout") return message;
  if (message === "layout_quality_failed") return message;
  if (message === "aborted") return "timeout";
  if (/^ai_\d{3}$/.test(message)) return message;
  return "ai_failed";
}

export async function callSceneModel(
  call: SceneModelCall,
): Promise<SceneModelReply> {
  const key = surplusKey(call.keyScope ?? "overlays");
  if (!key) throw new Error("no_provider");
  const base =
    process.env.SURPLUS_API_BASE ?? "https://api.surplusintelligence.ai/v1";
  const deadline = Date.now() + call.timeoutMs;

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const last = attempt === ATTEMPTS - 1;
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new Error("timeout");
    try {
      const { response, data } = await fetchBoundedJson<ChatCompletionResponse>(
        `${base}/chat/completions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: call.model,
            temperature: 0,
            max_completion_tokens: call.maxCompletionTokens,
            // The gateway forwards Claude requests without translating this
            // OpenAI-only option. The prompt + parser still require JSON.
            ...(!call.model.startsWith("claude-")
              ? { response_format: { type: "json_object" } }
              : {}),
            ...(call.promptCacheKey && call.model.startsWith("gpt-")
              ? { prompt_cache_key: call.promptCacheKey }
              : {}),
            messages: [
              { role: "system", content: call.system },
              ...(call.reference
                ? [{ role: "system", content: call.reference }]
                : []),
              {
                role: "user",
                content: call.images?.length
                  ? [
                      { type: "text", text: call.user },
                      ...call.images.map((image) => {
                        const { jpeg, detail = "high" } =
                          typeof image === "string" ? { jpeg: image } : image;
                        return {
                          type: "image_url",
                          image_url: {
                            url: `data:image/jpeg;base64,${jpeg}`,
                            detail,
                          },
                        };
                      }),
                    ]
                  : call.user,
              },
            ],
          }),
        },
        {
          timeoutMs: remaining,
          maxBytes: MAX_PROVIDER_RESPONSE_BYTES,
          signal: call.signal,
        },
      );
      if (!response.ok) throw new Error(`ai_${response.status}`);
      const choice = data.choices?.[0];
      if (choice?.finish_reason === "length") {
        // Says whether the budget went on the answer or on thinking about it,
        // which decides whether a bigger cap or a shorter answer is the fix.
        console.warn("[scene] answer truncated", {
          model: call.model,
          cap: call.maxCompletionTokens,
          completionTokens: data.usage?.completion_tokens,
          reasoningTokens:
            data.usage?.completion_tokens_details?.reasoning_tokens,
        });
        throw new Error("answer_truncated");
      }
      const content = choice?.message?.content ?? "";
      if (content.trim() && !data.error) {
        return { content, finishReason: choice?.finish_reason };
      }
      if (last || !isTransient(data.error, content)) {
        throw new Error(
          data.error?.code ? `ai_${data.error.code}` : "empty_answer",
        );
      }
    } catch (error) {
      if (
        last ||
        !isRetryableProviderFailure(error) ||
        deadline - Date.now() <= RETRY_PAUSE_MS
      ) {
        throw error;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, RETRY_PAUSE_MS));
  }
  throw new Error("empty_answer");
}
