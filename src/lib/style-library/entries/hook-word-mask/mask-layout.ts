/** The size of the big word, with no drawing in it. */

const FIT_WIDTH = 880;
const MAX_SIZE = 270;
const MIN_SIZE = 120;
/** Inter Black at -0.04em tracking, average glyph width in ems, a little wide on purpose. */
const CHAR_EM = 0.62;

export const wordSize = (word: string): number =>
  Math.round(
    Math.max(
      MIN_SIZE,
      Math.min(MAX_SIZE, FIT_WIDTH / Math.max(1, [...word].length * CHAR_EM)),
    ),
  );
