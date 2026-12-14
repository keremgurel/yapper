import { record, UUID, type PlanInput } from "../protocol";
import { TURN_LIMITS } from "./limits";
import type { ToolCall } from "./messages";
import { invocationIDs, type LoopState, type PendingCall } from "./state";
import { checkAct } from "./tools/act-check";
import { describeActions, findActions } from "./tools/catalog";
import { readProject, readTimeline } from "./tools/project";
import { describeRecipes, findRecipes } from "./tools/recipes";
import { spokenNumbers } from "./tools/spoken-numbers";
import { readTranscript, spokenSentences } from "./tools/transcript";
import type { ClientCall } from "./wire";

/**
 * One tool call from the model: answered here from the snapshot, or turned
 * into a call for the Mac after the server's checks.
 */
export type Dispatched =
  | { kind: "answer"; content: string }
  | { kind: "client"; call: ClientCall; pending: PendingCall };

export interface DispatchEnv {
  state: LoopState;
  context: Record<string, unknown>;
  catalog: PlanInput["catalog"];
  brandKit?: () => Promise<unknown>;
}

export async function dispatch(
  call: ToolCall,
  env: DispatchEnv,
): Promise<Dispatched> {
  let args: Record<string, unknown>;
  try {
    const parsed = JSON.parse(call.function.arguments || "{}");
    if (!record(parsed)) throw new Error();
    args = parsed;
  } catch {
    return answer(`${call.function.name}: arguments were not a JSON object.`);
  }
  const max = TURN_LIMITS.readChars;
  const { context, catalog, state } = env;
  switch (call.function.name) {
    case "read_transcript":
      return answer(
        readTranscript(
          context,
          numbers(args, ["from", "to", "firstWord", "lastWord"]),
          max,
        ),
      );
    case "read_timeline":
      return answer(
        readTimeline(
          context,
          { kinds: strings(args.kinds), ...numbers(args, ["from", "to"]) },
          max,
        ),
      );
    case "read_project":
      return answer(readProject(context, strings(args.sections), max));
    case "find_actions":
      return answer(findActions(catalog, String(args.query ?? "")));
    case "describe_actions":
      return answer(describeActions(catalog, strings(args.ids)));
    case "find_recipes":
      return answer(
        findRecipes(String(args.query ?? ""), String(args.shelf ?? "")),
      );
    case "describe_recipes":
      return answer(describeRecipes(strings(args.ids)));
    case "brand_kit":
      return answer(
        env.brandKit
          ? JSON.stringify(await env.brandKit())
          : "No brand kit is available in this session.",
      );
    case "act":
      return act(call.id, args, env);
    case "look":
      return look(call.id, args, context, state);
    default:
      return answer(`There is no tool called ${call.function.name}.`);
  }
}

function act(
  id: string,
  args: Record<string, unknown>,
  { state, context, catalog }: DispatchEnv,
): Dispatched {
  const actions = Array.isArray(args.actions) ? args.actions : [];
  if (state.counts.actCalls >= TURN_LIMITS.actCalls)
    return answer(
      "No more edits fit in this turn. Reply with what changed so far.",
    );
  if (state.counts.actions + actions.length > TURN_LIMITS.actions)
    return answer(
      `Only ${TURN_LIMITS.actions - state.counts.actions} more actions fit in this turn.`,
    );
  const request = state.request ?? "";
  const check = checkAct(actions, catalog, context, {
    request,
    spoken: spokenNumbers([...speechTexts(context), request]),
    earlier: (state.appliedEdits ?? []).flat(),
  });
  if (!check.ok) {
    state.counts.refusals += 1;
    return answer(
      `Refused before running, nothing changed:\n- ${check.problems.join("\n- ")}`,
    );
  }
  const typed = actions as Array<{
    action: string;
    arguments: Record<string, unknown>;
  }>;
  const index = state.counts.actCalls;
  state.counts.actCalls += 1;
  state.counts.actions += typed.length;
  return {
    kind: "client",
    call: {
      id,
      tool: "act",
      actions: typed.map(({ action, arguments: a }) => ({
        action,
        arguments: a,
      })),
      invocationIDs: invocationIDs(state.executionID, index, typed.length),
      revision: Number(context.revision ?? 0),
    },
    pending: {
      id,
      tool: "act",
      notes: check.notes,
      actionCount: typed.length,
      actions: typed,
    },
  };
}

function look(
  id: string,
  args: Record<string, unknown>,
  context: Record<string, unknown>,
  state: LoopState,
): Dispatched {
  if (state.counts.lookCalls >= TURN_LIMITS.lookCalls)
    return answer(
      "No more looks fit in this turn. Reply with what you saw and changed.",
    );
  const duration = Number(context.duration ?? Infinity);
  const at = (Array.isArray(args.at) ? args.at : [])
    .filter(
      (t): t is number => typeof t === "number" && Number.isFinite(t) && t >= 0,
    )
    .map((t) => Math.min(t, Math.max(0, duration - 0.05)))
    .slice(0, TURN_LIMITS.lookMoments);
  if (!at.length)
    return answer("look needs at: timeline seconds inside the video.");
  const overlayID =
    typeof args.overlayID === "string" && UUID.test(args.overlayID)
      ? args.overlayID
      : undefined;
  state.counts.lookCalls += 1;
  return {
    kind: "client",
    call: { id, tool: "look", at, ...(overlayID ? { overlayID } : {}) },
    pending: { id, tool: "look" },
  };
}

function answer(content: string): Dispatched {
  return { kind: "answer", content };
}

function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string")
    : [];
}

function numbers<K extends string>(
  args: Record<string, unknown>,
  keys: K[],
): Partial<Record<K, number>> {
  const out: Partial<Record<K, number>> = {};
  for (const key of keys)
    if (typeof args[key] === "number" && Number.isFinite(args[key]))
      out[key] = args[key] as number;
  return out;
}

/** The speech as plain text: timed sentences and the numbered transcript
 * with its word numbers taken out, so they are not read as spoken numbers. */
function speechTexts(context: Record<string, unknown>): string[] {
  const runs = Array.isArray(context.transcript) ? context.transcript : [];
  return [
    ...spokenSentences(context).map((sentence) => sentence.text),
    ...runs
      .filter((run) => record(run) && typeof run.text === "string")
      .map((run) =>
        (run as { text: string }).text
          .replace(/\[?\d+:/g, "")
          .replace(/[([]pause [\d.]+-[\d.]+[)\]]/g, ""),
      ),
  ];
}
