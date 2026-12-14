import { callSceneModel } from "@/lib/studio/scene/scene-model-call";
import { extractJsonObject } from "@/lib/studio/scene/reply-json";
import type { DraftInput } from "./input";
import { DRAFT_SYSTEM, draftUserMessage } from "./prompt";
import { parseDraftReply, type DraftReply } from "./reply";

/** A small fast model: the whole job is reading one transcript once. */
export const DRAFT_MODEL = "claude-haiku-5.5";

/**
 * The line each picked overlay opens Chirpy with, written by a model that
 * has read the take. One call for every look picked together. The Mac shows
 * its own quick line first and swaps this in only where the creator has not
 * touched it, so a slow or failed call costs them nothing.
 */
export async function draftChirpyLines(
  input: DraftInput,
  signal?: AbortSignal,
): Promise<DraftReply> {
  const reply = await callSceneModel({
    model: process.env.AI_CHIRPY_DRAFT_MODEL ?? DRAFT_MODEL,
    system: DRAFT_SYSTEM,
    user: draftUserMessage(input),
    // Room for the model to think a little; the answer itself is a few
    // hundred tokens.
    maxCompletionTokens: 3000,
    timeoutMs: 20_000,
    signal,
    keyScope: "chirpy",
  });
  return parseDraftReply(input, extractJsonObject(reply.content));
}
