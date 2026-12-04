/** More than seven and viewers start counting instead of reading. */
export const MAX_PILLS = 7;

export interface SlotWords {
  /** The words that roll through the pill, in order. */
  pills: string[];
  /** The word the sentence lands on, or empty for none. */
  final: string;
}

/** One word per line. The last line is where the sentence lands; the lines before it roll through the pill. */
export function parseWords(text: string): SlotWords {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return { pills: [], final: "" };
  const final = lines[lines.length - 1];
  return { pills: lines.slice(0, -1).slice(0, MAX_PILLS), final };
}
