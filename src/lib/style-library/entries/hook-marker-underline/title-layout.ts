/**
 * How the title breaks into lines and which part of it gets the marker, with
 * no drawing in it. Lines are broken here rather than by the browser so each
 * line can make its own entrance, the way the recipe brings in its two lines
 * four frames apart.
 */

/** Text runs from the left margin to the right one on the 1080 frame. */
export const TITLE_WIDTH = 920;
export const MAX_SIZE = 96;
const MIN_SIZE = 56;
/** Inter Bold at -0.028em tracking: average glyph and space width in ems, kept a little wide on purpose. */
const CHAR_EM = 0.58;
const SPACE_EM = 0.26;

export interface TitleToken {
  text: string;
  /** True for the word or phrase that gets the marker. It never breaks across lines. */
  marked: boolean;
}

const normal = (word: string) =>
  word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Splits the title into words, with the marked phrase kept whole as one
 * token. Matching ignores case and punctuation. When the phrase is not in the
 * title the last word is marked instead.
 */
export function tokenize(title: string, mark: string): TitleToken[] {
  const words = title.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const wanted = mark.split(/\s+/).map(normal).filter(Boolean);
  let at = -1;
  if (wanted.length > 0) {
    for (let i = 0; i + wanted.length <= words.length && at < 0; i += 1) {
      if (wanted.every((w, k) => normal(words[i + k]) === w)) at = i;
    }
  }
  const start = at >= 0 ? at : words.length - 1;
  const end = at >= 0 ? at + wanted.length : words.length;
  return [
    ...words.slice(0, start).map((text) => ({ text, marked: false })),
    { text: words.slice(start, end).join(" "), marked: true },
    ...words.slice(end).map((text) => ({ text, marked: false })),
  ];
}

/** Estimated width in pixels of `text` at `size`. */
export const textWidth = (text: string, size: number): number =>
  [...text].reduce((sum, ch) => sum + (ch === " " ? SPACE_EM : CHAR_EM), 0) *
  size;

/** The largest type size up to the maximum at which the longest token fits on a line. */
export function fitSize(tokens: TitleToken[]): number {
  const widest = Math.max(0, ...tokens.map((t) => textWidth(t.text, 1)));
  if (widest === 0) return MAX_SIZE;
  return Math.max(MIN_SIZE, Math.min(MAX_SIZE, TITLE_WIDTH / widest));
}

/** Fills lines greedily up to the title width. */
export function breakLines(tokens: TitleToken[], size: number): TitleToken[][] {
  const lines: TitleToken[][] = [];
  let line: TitleToken[] = [];
  let width = 0;
  for (const token of tokens) {
    const w = textWidth(token.text, size);
    const next = line.length === 0 ? w : width + SPACE_EM * size + w;
    if (line.length > 0 && next > TITLE_WIDTH) {
      lines.push(line);
      line = [token];
      width = w;
    } else {
      line.push(token);
      width = next;
    }
  }
  if (line.length > 0) lines.push(line);
  return lines;
}
