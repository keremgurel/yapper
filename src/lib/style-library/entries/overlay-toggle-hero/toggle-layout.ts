/**
 * The control's size and where each word goes, worked out from the text
 * alone. The recipe's 1080 x 220 close-up on a wide frame becomes 960 x 190
 * on the tall one: the same proportions, 60 px from either edge.
 */

export const CONTROL_W = 960;
export const CONTROL_H = 190;
export const CONTROL_X = (1080 - CONTROL_W) / 2;
/** The thumb is inset this far from the track on every side. */
export const PAD = 14;
export const THUMB_H = CONTROL_H - PAD * 2;
/** The recipe's 72 px words, scaled with the control. */
const MAX_FONT = 62;
/** Inter at 700 averages about 0.6 em per character. */
const EM_PER_CHAR = 0.6;
/** The tick is 1.08 em wide and sits 0.3 em from the word. */
export const ICON_EM = 1.08;
export const ICON_GAP_EM = 0.3;
/** Room kept free inside a segment so the word never touches the thumb's edge. */
const SIDE_ROOM = 36;

export const segmentWidth = (count: number) =>
  (CONTROL_W - PAD * 2) / Math.max(1, count);

/** One size for every word, the largest that fits the longest one with its tick. */
export function labelSize(labels: string[]): number {
  const longest = Math.max(1, ...labels.map((label) => label.length));
  const room = segmentWidth(labels.length) - SIDE_ROOM;
  const fit = room / (EM_PER_CHAR * longest + ICON_EM + ICON_GAP_EM);
  return Math.max(24, Math.min(MAX_FONT, Math.floor(fit)));
}

/**
 * Where the pointer's tip presses a segment, on the frame: just right of the
 * segment's middle and three quarters down, where the recipe clicks.
 */
export function clickPoint(
  index: number,
  count: number,
  top: number,
): { x: number; y: number } {
  const width = segmentWidth(count);
  return {
    x: CONTROL_X + PAD + width * (index + 0.52),
    y: top + CONTROL_H * 0.77,
  };
}
