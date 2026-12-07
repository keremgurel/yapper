import type { DialGeometry } from "./dial-motion";

/** Side margin of the line on the 1080 frame. */
export const MARGIN = 84;
export const TITLE_LINE_HEIGHT = 1.04;
/** The line's top sits this far under the dial's top, so it reads off the dial. */
const TITLE_BELOW_ARC = 104;
/** Arc length between two numbers, about 218 px at this radius; a number keeps a little air inside it. */
const DIGIT_ROOM_PX = 190;
const DIGIT_MAX = 104;
/** Inter heavy digits run about 0.62 em wide. */
const CHAR_EM = 0.62;

/** The dial's numbers shrink only when the longest one would crowd its neighbours. */
export function digitSize(labels: string[]): number {
  const longest = Math.max(1, ...labels.map((label) => label.length));
  return Math.min(DIGIT_MAX, Math.floor(DIGIT_ROOM_PX / (longest * CHAR_EM)));
}

/** Big for a short line, smaller as it grows, so it stays within three lines. */
export function titleSize(text: string): number {
  const length = text.length;
  if (length <= 16) return 132;
  if (length <= 28) return 116;
  return 100;
}

export function dialGeometry(
  arcTop: number,
  labels: string[],
  lineText: string,
): DialGeometry {
  const size = titleSize(lineText);
  const titleTop = arcTop + TITLE_BELOW_ARC;
  return {
    arcTop,
    digitSize: digitSize(labels),
    slotLeft: MARGIN,
    slotY: titleTop + (size * TITLE_LINE_HEIGHT) / 2,
    titleSize: size,
  };
}

export const titleTopFor = (arcTop: number) => arcTop + TITLE_BELOW_ARC;
