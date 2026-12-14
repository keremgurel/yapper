/**
 * Which models run a turn. The primary runs every turn; the escalation model
 * takes over a turn after repeated refusals. Set from the eval numbers in
 * docs/chirpy-eval.md; the env vars override them without a deploy of code.
 */
export const TURN_MODELS = {
  primary: process.env.AI_CHIRPY_TURN_MODEL?.trim() || "claude-sonnet-5.5",
  escalate: process.env.AI_CHIRPY_TURN_ESCALATE_MODEL?.trim() || undefined,
};
