import { record } from "../../protocol";
import { spokenSentences } from "./transcript";

/** What the creator says, as plain text: the timed sentences and the
 * transcript runs. The two can hold the same words, so this is for
 * looking things up, not counting them (see `speechOnce`). */
export function speechTexts(context: Record<string, unknown>): string[] {
  return [...sentenceTexts(context), ...runTexts(context)];
}

/** The speech once: the transcript runs, or the timed sentences when there
 * are no runs. */
export function speechOnce(context: Record<string, unknown>): string[] {
  const runs = runTexts(context);
  return runs.length ? runs : sentenceTexts(context);
}

function sentenceTexts(context: Record<string, unknown>): string[] {
  return spokenSentences(context).map((sentence) => sentence.text);
}

/** Transcript runs with word numbers and pause marks taken out. */
function runTexts(context: Record<string, unknown>): string[] {
  const runs = Array.isArray(context.transcript) ? context.transcript : [];
  return runs
    .filter((run) => record(run) && typeof run.text === "string")
    .map((run) =>
      (run as { text: string }).text
        .replace(/\[?\d+:/g, "")
        .replace(/[([]pause [\d.]+-[\d.]+[)\]]/g, ""),
    );
}
