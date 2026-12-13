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

export const COMPOSE_MODEL = () =>
  process.env.AI_CHIRPY_COMPOSE_MODEL ?? "claude-opus-4.8";

/**
 * Writes a block from a recipe and a brief: one model call, checked, and one
 * more with the problems if the first module or its fields were refused.
 */
export async function composeBlock(
  input: ComposeInput,
  signal?: AbortSignal,
): Promise<ComposeResult> {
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
    const reply = await callSceneModel({
      model: COMPOSE_MODEL(),
      system: COMPOSE_SYSTEM,
      reference,
      user:
        attempt === 0
          ? user
          : `${user}\n\nYour answer:\n${last}\n\n${COMPOSE_REPAIR(problems)}`,
      maxCompletionTokens: 16_000,
      timeoutMs: attempt === 0 ? 120_000 : 90_000,
      signal,
      keyScope: "chirpy",
    });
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
