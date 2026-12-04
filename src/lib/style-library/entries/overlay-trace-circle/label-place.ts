import type { TraceBox } from "./trace-path";

export const LABEL_SIZE = 46;
export const LABEL_PAD_X = 26;
export const LABEL_HEIGHT = 76;
const GAP = 26;
const MARGIN = 70;
const TOP_LIMIT = 140;
/** The loop grows about 5% past its box at the end of the overshoot. */
const LOOP_REACH = 0.55;

/**
 * Where the label sits: centred over the loop with a small gap, or under it
 * when there is no room above. Its middle is pulled in from the sides so an
 * estimated width stays inside the frame margins.
 */
export function labelPlace(
  box: TraceBox,
  text: string,
): { centerX: number; top: number; below: boolean } {
  const width = Math.min(
    940,
    text.length * LABEL_SIZE * 0.56 + LABEL_PAD_X * 2,
  );
  const half = width / 2;
  const centerX = Math.min(
    1080 - MARGIN - half,
    Math.max(MARGIN + half, box.cx),
  );
  const above = box.cy - box.height * LOOP_REACH - GAP - LABEL_HEIGHT;
  if (above >= TOP_LIMIT) return { centerX, top: above, below: false };
  return { centerX, top: box.cy + box.height * LOOP_REACH + GAP, below: true };
}
