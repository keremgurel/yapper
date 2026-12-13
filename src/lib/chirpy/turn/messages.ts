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
