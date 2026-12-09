/**
 * Sizes for the stat line, from estimated widths of Inter (no measuring, so
 * every frame lays out the same). The number gets as big as the line allows
 * up to its cap; when the words leave it too little room, the words after
 * the number drop to a second line.
 */

export const LINE_WIDTH = 960;
export const WORD_SIZE = 62;
export const GAP = 30;
const NUMBER_MAX = 300;
const NUMBER_MIN = 150;
/** Below this the number stops looking like the headline, so the line wraps instead. */
const ONE_LINE_MIN = 200;

/** Width of Inter 800 with tabular digits and tight tracking, per character, in em. */
function numberEm(text: string): number {
  return [...text].reduce(
    (sum, ch) =>
      sum +
      (/[.,]/.test(ch)
        ? 0.28
        : /[$%€£]/.test(ch)
          ? 0.66
          : /[MWmw]/.test(ch)
            ? 0.92
            : 0.6),
    0,
  );
}

/** Width of Inter 500 words, per character, in em. */
function wordEm(text: string): number {
  return [...text].reduce(
    (sum, ch) =>
      sum +
      (ch === " "
        ? 0.26
        : /[A-Z]/.test(ch)
          ? 0.66
          : /[mw]/.test(ch)
            ? 0.8
            : /[ijlt.,'!]/.test(ch)
              ? 0.3
              : 0.54),
    0,
  );
}

export interface StatLayout {
  numberSize: number;
  /** True when the words after the number sit on their own line. */
  wrapped: boolean;
}

const fit = (room: number, em: number) =>
  Math.round(Math.max(NUMBER_MIN, Math.min(NUMBER_MAX, room / em)));

export function statLayout(
  before: string,
  number: string,
  after: string,
): StatLayout {
  const em = Math.max(0.6, numberEm(number));
  const side = (text: string) => (text ? wordEm(text) * WORD_SIZE + GAP : 0);
  const oneLine = (LINE_WIDTH - side(before) - side(after)) / em;
  if (!after || oneLine >= ONE_LINE_MIN) {
    return {
      numberSize: fit(LINE_WIDTH - side(before) - side(after), em),
      wrapped: false,
    };
  }
  return { numberSize: fit(LINE_WIDTH - side(before), em), wrapped: true };
}
