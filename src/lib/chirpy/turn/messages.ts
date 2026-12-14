/** Chat Completions message shapes the loop keeps between steps. */

export interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

export type ContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string; detail?: "low" | "high" } };

export type ChatMessage =
  | { role: "system"; content: string }
  | { role: "user"; content: string | ContentPart[] }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };

/**
 * Pictures are seen once. After the call that looked at them, each image is
 * replaced by a line saying what it was, so the state saved between steps
 * stays small and later calls do not pay for the same pixels again.
 */
export function forgetImages(messages: ChatMessage[]): ChatMessage[] {
  return messages.map((message) => {
    if (message.role !== "user" || typeof message.content === "string")
      return message;
    const lines = message.content.map((part) =>
      part.type === "image_url" ? "[a still shown earlier]" : part.text,
    );
    return { role: "user", content: lines.join("\n") };
  });
}

export function imageCount(messages: ChatMessage[]): number {
  return messages.reduce(
    (count, message) =>
      count +
      (message.role === "user" && Array.isArray(message.content)
        ? message.content.filter((part) => part.type === "image_url").length
        : 0),
    0,
  );
}

/** Rough prompt size in tokens, for the budget check before a call: about
 * three characters a token, and a high-detail still at about 1,600. */
export function estimatedTokens(messages: ChatMessage[]): number {
  let chars = 0;
  for (const message of messages) {
    if (typeof message.content === "string") chars += message.content.length;
    else if (Array.isArray(message.content))
      for (const part of message.content)
        if (part.type === "text") chars += part.text.length;
    if (message.role === "assistant" && message.tool_calls)
      chars += JSON.stringify(message.tool_calls).length;
  }
  return Math.ceil(chars / 3) + imageCount(messages) * 1_600;
}
