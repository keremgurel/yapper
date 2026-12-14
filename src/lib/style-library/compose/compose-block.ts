import { callSceneModel } from "@/lib/studio/scene/scene-model-call";
import { extractJsonObject } from "@/lib/studio/scene/reply-json";
import { baseSource } from "./base-source";
import { COMPOSE_REPAIR, COMPOSE_SYSTEM } from "./compose-prompt";
import { checkBlockSpec, type ComposedSpec } from "./block-spec";
import { checkBlockModule } from "./validate-module";

export interface ComposeInput {
  brief: string;
  baseStyleID: string;
  /** The recipe as Chirpy knows it: name, summary, fields and settings. */
  recipe?: unknown;
  /** A block it wrote before, to revise instead of starting over. */
  previous?: { source: string; spec: ComposedSpec };
}

export type ComposeResult =
  | {
      ok: true;
      spec: ComposedSpec;
      source: string;
      script: string;
      hash: string;
    }
  | { ok: false; problems: string[] };

/** Picked on three briefs (2026-12-13): gpt-6.2-sol wrote all three in
 * 18 to 28 s for under a cent settled; claude-sonnet-5.5 also wrote all three
 * at about five times the cost; claude-opus-4.8 wrote one in 81 s, timed out
 * on two, and cost $0.14 settled. */
export const COMPOSE_MODEL = () =>
  process.env.AI_CHIRPY_COMPOSE_MODEL ?? "gpt-6.2-sol";

/** All the time one compose may take, inside the route's 240 s. A whole
 * block took the default model up to 28 s and a slower one 80 s or more (it
 * thinks before it writes, and the gateway ignores reasoning budgets), so the
 * first try gets most of it and a repair runs only when enough is left. */
export const COMPOSE_DEADLINE_MS = 220_000;
const FIRST_TRY_MS = 200_000;
const MIN_REPAIR_MS = 45_000;

/**
 * Writes a block from a recipe and a brief: one model call, checked, and one
 * more with the problems if the first module or its fields were refused and
 * there is time left. Running out of time is a refusal that says so.
 */
export async function composeBlock(
  input: ComposeInput,
  signal?: AbortSignal,
  now: () => number = Date.now,
): Promise<ComposeResult> {
  const deadline = now() + COMPOSE_DEADLINE_MS;
  const source = await baseSource(input.baseStyleID);
  if (!source)
    return { ok: false, problems: [`No recipe ${input.baseStyleID}.`] };
  const reference = `Recipe ${input.baseStyleID}:\n${JSON.stringify(input.recipe ?? {})}\n\nIts source:\n${source}`;
  const user = JSON.stringify({
    brief: input.brief,
    ...(input.previous
      ? {
          revise: "Change the block below as the brief says and keep the rest.",
          previous: input.previous,
        }
      : {}),
  });
  let problems: string[] = [];
  let last = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const left = deadline - now();
    if (attempt > 0 && left < MIN_REPAIR_MS) break;
    const reply = await callSceneModel({
      model: COMPOSE_MODEL(),
      system: COMPOSE_SYSTEM,
      reference,
      user:
        attempt === 0
          ? user
          : `${user}\n\nYour answer:\n${last}\n\n${COMPOSE_REPAIR(problems)}`,
      maxCompletionTokens: 16_000,
      timeoutMs: Math.min(left, FIRST_TRY_MS),
      signal,
      keyScope: "chirpy",
    }).catch((error: unknown) => {
      if (signal?.aborted || !isTimeout(error)) throw error;
      return null;
    });
    if (!reply)
      return {
        ok: false,
        problems: [
          ...problems,
          "Writing the block took too long. Ask for a simpler change, or fewer moving parts.",
        ],
      };
    last = reply.content.slice(0, 60_000);
    const raw = extractJsonObject(reply.content);
    const spec = checkBlockSpec(raw);
    const built =
      raw &&
      typeof raw === "object" &&
      typeof (raw as { source?: unknown }).source === "string"
        ? await checkBlockModule((raw as { source: string }).source)
        : ({ ok: false, problems: ["There is no source."] } as const);
    problems = [
      ...(spec.ok ? [] : spec.problems),
      ...(built.ok ? [] : built.problems),
    ];
    if (spec.ok && built.ok)
      return {
        ok: true,
        spec: spec.spec,
        source: (raw as { source: string }).source,
        script: built.script,
        hash: built.hash,
      };
  }
  return { ok: false, problems };
}

function isTimeout(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: unknown }).code === "timeout"
  );
}
