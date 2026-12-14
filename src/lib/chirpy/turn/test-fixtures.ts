import contract from "../../../../protocol/app-actions.schema.json";
import type { ModelReply, ModelRequest } from "./model";
import type { TurnDeps } from "./loop";
import type { TurnRequest } from "./wire";

/** Shared fixtures for the turn loop's unit tests. */
export const IDS = {
  execution: "11111111-1111-4111-8111-111111111111",
  project: "22222222-2222-4222-8222-222222222222",
  session: "33333333-3333-4333-8333-333333333333",
  media: "44444444-4444-4444-8444-444444444444",
  block: "55555555-5555-4555-8555-555555555555",
};

export const CATALOG = contract["x-actions"]
  .filter(
    (action) =>
      action.runtime === "client" && !("legacy" in action && action.legacy),
  )
  .map((action) => ({ id: action.id }));

export function context(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    projectID: IDS.project,
    sessionID: IDS.session,
    revision: 3,
    name: "Coffee year",
    duration: 20,
    playhead: 0,
    speechAvailable: true,
    transcript: [
      {
        mediaID: IDS.media,
        text: "0:I 1:tracked 2:every 3:coffee. [4:um] 5:412 6:coffees. 7:Then 8:I 9:bought 10:a 11:grinder.",
      },
    ],
    speech: [
      { text: "I", time: 0.4, end: 0.6 },
      { text: "tracked", time: 0.6, end: 1 },
      { text: "every", time: 1, end: 1.3 },
      { text: "coffee.", time: 1.3, end: 1.8 },
      { text: "412", time: 2.5, end: 3 },
      { text: "coffees.", time: 3, end: 3.6 },
      { text: "Then", time: 4, end: 4.2 },
      { text: "I", time: 4.2, end: 4.3 },
      { text: "bought", time: 4.3, end: 4.6 },
      { text: "a", time: 4.6, end: 4.7 },
      { text: "grinder.", time: 4.7, end: 5.2 },
    ],
    timelineItems: [
      {
        id: "66666666-6666-4666-8666-666666666666",
        kind: "clip",
        start: 0,
        end: 20,
        media: "take.mp4",
      },
      {
        id: "77777777-7777-4777-8777-777777777777",
        kind: "caption",
        start: 0.4,
        end: 1.3,
        text: "I tracked every",
      },
    ],
    hostedBlocks: [],
    layoutSpans: [],
    ...overrides,
  };
}

export function request(overrides: Partial<TurnRequest> = {}): TurnRequest {
  return {
    protocolVersion: 2,
    executionID: IDS.execution,
    projectID: IDS.project,
    sessionID: IDS.session,
    revision: 3,
    step: 0,
    context: context(),
    catalog: CATALOG,
    messages: [
      { role: "user", content: "Add a stat roll when I say 412 coffees." },
    ],
    ...overrides,
  };
}

export function toolReply(
  calls: Array<{ name: string; args: unknown; id?: string }>,
  content = "",
): ModelReply {
  return {
    content,
    toolCalls: calls.map((call, index) => ({
      id: call.id ?? `call_${call.name}_${index}`,
      type: "function",
      function: { name: call.name, arguments: JSON.stringify(call.args) },
    })),
    finishReason: "tool_calls",
    usage: { promptTokens: 1000, cachedTokens: 0, completionTokens: 50 },
  };
}

export function textReply(content: string): ModelReply {
  return {
    content,
    toolCalls: [],
    finishReason: "stop",
    usage: { promptTokens: 1000, cachedTokens: 0, completionTokens: 30 },
  };
}

/** A model that answers from a script and records every request. */
/** A scripted model. Escalation is off unless a test names a model, so
 * block placements run on the primary. */
export function scripted(
  replies: Array<ModelReply | Error>,
  escalate?: string,
) {
  const requests: ModelRequest[] = [];
  const deps: TurnDeps = {
    callModel: async (req) => {
      requests.push(structuredClone(req));
      const next = replies.shift();
      if (!next) throw new Error("script ran out");
      if (next instanceof Error) throw next;
      return next;
    },
    now: () => 1_000,
    models: { primary: "claude-haiku-5.5", escalate },
  };
  return { deps, requests };
}

export const STAT_ROLL = {
  action: "editor.styles.placeBlock",
  arguments: {
    styleID: "cards.stat-roll",
    at: { kind: "phrase", phrase: "412 coffees" },
    content: [
      { field: "number", value: "412" },
      { field: "after", value: "coffees" },
    ],
  },
};
