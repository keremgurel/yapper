/**
 * The size of the pill and its type, decided once from the whole line so the
 * pill never grows while it types. The recipe's pill is 1240 x 132 with 56 px
 * type on a wide frame; here it is 940 wide on a 1080 frame, and a longer
 * line wraps onto a second line at a smaller size instead of widening it.
 */

export const PILL_WIDTH = 940;
export const PAD_LEFT = 48;
export const PAD_RIGHT = 20;
export const PAD_Y = 34;
export const BUTTON = 84;
export const BUTTON_GAP = 24;
export const LINE_HEIGHT = 1.16;

/** Room for text between the left padding and the voice button. */
export const TEXT_WIDTH =
  PILL_WIDTH - PAD_LEFT - PAD_RIGHT - BUTTON - BUTTON_GAP;

const MAX_SIZE = 54;
const MIN_SIZE = 40;
/** Average advance of Inter 500 with spaces, in ems. */
const CHAR_EM = 0.53;
/** Wrapping breaks at words, so a wrapped line never fills its whole width. */
const WRAP_SLACK = 0.86;
const MAX_LINES = 3;

export interface PillLayout {
  fontSize: number;
  lines: number;
  height: number;
}

export function pillLayout(text: string): PillLayout {
  const ems = Math.max(1, text.length) * CHAR_EM;
  let lines = 1;
  let fontSize = MAX_SIZE;
  for (; lines <= MAX_LINES; lines += 1) {
    const slack = lines === 1 ? 1 : WRAP_SLACK;
    fontSize = Math.min(
      MAX_SIZE,
      Math.floor((TEXT_WIDTH * lines * slack) / ems),
    );
    if (fontSize >= MIN_SIZE) break;
  }
  lines = Math.min(lines, MAX_LINES);
  fontSize = Math.max(fontSize, MIN_SIZE);
  const height = Math.round(
    Math.max(BUTTON + 2 * 24, lines * fontSize * LINE_HEIGHT + 2 * PAD_Y),
  );
  return { fontSize, lines, height };
}
