import { fetchBoundedJson, OutboundHttpError } from "@/lib/http/outbound";
import { surplusKey } from "@/lib/providers/surplus-key";
import type { ChatMessage, ToolCall } from "./messages";
import type { ToolDefinition } from "./tools/definitions";

/**
 * One model call of the turn loop: Chat Completions with function tools.
 * The loop owns retries, budgets and what the reply means; this only sends
 * the request and reads back the message, its tool calls and the usage.
 */
export interface ModelRequest {
  model: string;
  messages: ChatMessage[];
  tools: ToolDefinition[];
  /** "none" forces a plain answer, for the closing explanation. */
  toolChoice: "auto" | "none";
  maxCompletionTokens: number;
  timeoutMs: number;
  signal?: AbortSignal;
  /** Groups requests that share a prefix onto one cache (OpenAI models). */
  promptCacheKey?: string;
}

export interface ModelUsage {
  promptTokens: number;
  cachedTokens: number;
  completionTokens: number;
  /** What Surplus charged, when it says. */
  settledMicro?: number;
}

export interface ModelReply {
  content: string;
  toolCalls: ToolCall[];
  finishReason: string | null;
  usage: ModelUsage;
}

export type CallModel = (request: ModelRequest) => Promise<ModelReply>;

interface CompletionResponse {
  choices?: Array<{
    message?: { content?: string | null; tool_calls?: ToolCall[] };
    finish_reason?: string;
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    prompt_tokens_details?: { cached_tokens?: number } | null;
    buyer_cost_micro?: number;
  };
  error?: { code?: number; message?: string };
}

const MAX_PROVIDER_RESPONSE_BYTES = 2 * 1024 * 1024;

export const callTurnModel: CallModel = async (request) => {
  const key = surplusKey("chirpy");
  if (!key) throw new Error("no_provider");
  const base =
    process.env.SURPLUS_API_BASE ?? "https://api.surplusintelligence.ai/v1";
  const { response, data } = await fetchBoundedJson<CompletionResponse>(
    `${base}/chat/completions`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody(request)),
    },
    {
      timeoutMs: request.timeoutMs,
      maxBytes: MAX_PROVIDER_RESPONSE_BYTES,
      signal: request.signal,
    },
  );
  if (!response.ok) throw new Error(`ai_${response.status}`);
  if (data.error) throw new Error(`ai_${data.error.code ?? "error"}`);
  const choice = data.choices?.[0];
  if (!choice?.message) throw new Error("empty_answer");
  if (choice.finish_reason === "length") throw new Error("answer_truncated");
  return {
    content: choice.message.content ?? "",
    toolCalls: (choice.message.tool_calls ?? []).filter(
      (call) => call?.type === "function" && call.function?.name,
    ),
    finishReason: choice.finish_reason ?? null,
    usage: {
      promptTokens: data.usage?.prompt_tokens ?? 0,
      cachedTokens: data.usage?.prompt_tokens_details?.cached_tokens ?? 0,
      completionTokens: data.usage?.completion_tokens ?? 0,
      settledMicro: data.usage?.buyer_cost_micro,
    },
  };
};

export function requestBody(request: ModelRequest) {
  return {
    model: request.model,
    messages: request.messages,
    tools: request.tools,
    tool_choice: request.toolChoice,
    max_completion_tokens: request.maxCompletionTokens,
    ...(request.model.startsWith("gpt-") ? {} : { temperature: 0 }),
    ...(request.promptCacheKey && request.model.startsWith("gpt-")
      ? { prompt_cache_key: request.promptCacheKey }
      : {}),
  };
}

/** Busy or dropped, not wrong: worth one more go while there is time. */
export function retryableModelFailure(error: unknown): boolean {
  if (error instanceof OutboundHttpError)
    return error.code === "network_error" || error.code === "invalid_response";
  return (
    error instanceof Error &&
    /^(ai_(429|5\d\d)|empty_answer)$/.test(error.message)
  );
}
