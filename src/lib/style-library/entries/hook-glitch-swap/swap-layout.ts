/** Sizes for the lead and the swapping word, with no drawing in it. */

const FIT_WIDTH = 920;
const LEAD_MAX = 92;
const LEAD_MIN = 60;
const WORD_MAX = 200;
const WORD_MIN = 100;
/** Inter Bold and Black at tight tracking, average glyph widths in ems, a little wide on purpose. */
const LEAD_CHAR_EM = 0.55;
const WORD_CHAR_EM = 0.63;

const fit = (text: string, charEm: number, min: number, max: number): number =>
  Math.round(
    Math.max(
      min,
      Math.min(max, FIT_WIDTH / Math.max(1, [...text].length * charEm)),
    ),
  );

/** The endings in order, the last being the one it lands on. */
export const parseWords = (words: string): string[] =>
  words
    .split(",")
    .map((w) => w.trim())
    .filter(Boolean)
    .slice(0, 4);

export interface SwapLayout {
  lead: string;
  words: string[];
  leadSize: number;
  /** One size for every ending, set by the longest, so the swap does not breathe. */
  wordSize: number;
}

export function layoutSwap(lead: string, words: string): SwapLayout | null {
  const list = parseWords(words);
  if (list.length === 0) return null;
  const longest = list.reduce((a, b) =>
    [...b].length > [...a].length ? b : a,
  );
  return {
    lead: lead.trim(),
    words: list,
    leadSize: fit(lead.trim(), LEAD_CHAR_EM, LEAD_MIN, LEAD_MAX),
    wordSize: fit(longest, WORD_CHAR_EM, WORD_MIN, WORD_MAX),
  };
}
