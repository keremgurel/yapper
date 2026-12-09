/**
 * Sizes for the big word and the line under it, with no drawing in it.
 */

const WORD_FIT_WIDTH = 940;
const WORD_MAX_SIZE = 230;
const WORD_MIN_SIZE = 110;
/** Inter Black at -0.02em tracking, average glyph width in ems, a little wide on purpose. */
const WORD_CHAR_EM = 0.64;
/** The SVG box around the word, in ems: room above the caps and below the baseline. */
export const WORD_BOX_EM = 1.18;
export const BASELINE_EM = 0.93;
/** Tops of the tallest letters and bottoms of descenders, in ems from the baseline. */
export const ASCENT_EM = 0.78;
export const DESCENT_EM = 0.24;

export const REST_SIZE = 72;
const REST_CHAR_EM = 0.55;
export const REST_LINE_HEIGHT = 1.12;
const REST_WIDTH = 920;

export interface FillLayout {
  word: string;
  size: number;
  /** Lines of the rest of the hook. */
  rest: string[];
}

function wrap(text: string, size: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && [...next].length * REST_CHAR_EM * size > REST_WIDTH) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function layoutFill(word: string, rest: string): FillLayout | null {
  const big = word.trim();
  if (!big) return null;
  const size = Math.round(
    Math.max(
      WORD_MIN_SIZE,
      Math.min(
        WORD_MAX_SIZE,
        WORD_FIT_WIDTH / ([...big].length * WORD_CHAR_EM),
      ),
    ),
  );
  return { word: big, size, rest: wrap(rest.trim(), REST_SIZE) };
}
