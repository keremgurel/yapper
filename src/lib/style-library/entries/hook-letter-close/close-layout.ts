/**
 * Size and spread of the word, with no drawing in it. The word is sized to
 * fill the frame once closed, and its starting spread is capped so the
 * outer letters run only a little past the edges.
 */

const FIT_WIDTH = 900;
const MAX_SIZE = 200;
const MIN_SIZE = 96;
/** Inter Black at -0.045em tracking, average glyph width in ems, a little wide on purpose. */
const CHAR_EM = 0.6;
/** Extra space between letters at the start, in ems, before the cap below. */
const SPREAD_EM = 0.9;
/** The spread word may run this wide at most, a little past both edges of the frame. */
const SPREAD_MAX_WIDTH = 1500;

export interface CloseLayout {
  letters: string[];
  size: number;
  /** Extra space between neighbouring letters at the start, in pixels. */
  spreadPx: number;
}

export const closedWidth = (letters: number, size: number): number =>
  letters * CHAR_EM * size;

export function layoutClose(word: string): CloseLayout | null {
  const text = word.trim().replace(/\s+/g, " ");
  if (!text) return null;
  const letters = [...text];
  const size = Math.round(
    Math.max(
      MIN_SIZE,
      Math.min(MAX_SIZE, FIT_WIDTH / (letters.length * CHAR_EM)),
    ),
  );
  const gaps = Math.max(1, letters.length - 1);
  const room = (SPREAD_MAX_WIDTH - closedWidth(letters.length, size)) / gaps;
  return {
    letters,
    size,
    spreadPx: Math.max(0.25 * size, Math.min(SPREAD_EM * size, room)),
  };
}
