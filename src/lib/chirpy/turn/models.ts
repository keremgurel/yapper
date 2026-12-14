/**
 * Which models run a turn. The primary starts every turn; the escalation
 * model takes over a turn that writes a drawn block or after two refused
 * acts. Set from the eval numbers in docs/chirpy-eval.md; the env vars
 * override them without a deploy of code.
 */
export const TURN_MODELS = {
  primary: process.env.AI_CHIRPY_TURN_MODEL?.trim() || "claude-haiku-5.5",
  escalate: process.env.AI_CHIRPY_TURN_ESCALATE_MODEL?.trim() || "gpt-6.2-sol",
};
