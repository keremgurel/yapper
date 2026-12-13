import type { ModelUsage } from "./model";

/**
 * List prices per million tokens (uncached input, cached input, output),
 * from the Surplus catalog on 2026-12-13. The turn budget is kept at list
 * price, the basis credits are priced on (docs/unit-economics-and-pricing.md).
 * A model missing here is priced as the most expensive one listed, so an
 * unknown model can only end a turn early, never run it past its budget.
 */
const PER_MILLION: Record<string, [number, number, number]> = {
  "claude-haiku-5.5": [0.1, 0.01, 0.5],
  "claude-sonnet-5.5": [2, 0.2, 10],
  "claude-opus-5.5": [4, 0.4, 20],
  "gpt-5.4": [2.5, 0.25, 15],
  "gpt-5.4-mini": [0.75, 0.075, 4.5],
  "gpt-5.6-sol": [5, 0.5, 30],
  "gpt-5.6-terra": [2, 0.2, 12],
  "gpt-5.6-luna": [0.2, 0.02, 1.2],
  "gemini-4-argon": [4, 1, 20],
};
const FALLBACK: [number, number, number] = [5, 0.5, 30];

export function listUsd(model: string, usage: ModelUsage): number {
  const [input, cached, output] = PER_MILLION[model] ?? FALLBACK;
  const cachedTokens = Math.min(usage.cachedTokens, usage.promptTokens);
  return (
    ((usage.promptTokens - cachedTokens) * input +
      cachedTokens * cached +
      usage.completionTokens * output) /
    1e6
  );
}
