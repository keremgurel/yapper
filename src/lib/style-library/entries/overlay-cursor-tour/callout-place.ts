/** Callouts keep this far from the frame's sides and bottom. */
const MARGIN_X = 70;
const MARGIN_BOTTOM = 160;
const MAX_W = 820;
/** Gap between the stop and its callout, which leaves room for the pointer. */
const GAP = 84;
export const CALLOUT_FONT = 44;
const LINE_H = CALLOUT_FONT * 1.15;
const PAD_Y = 24;
/** Room for the stop's number on the left of the label. */
const BADGE = 70;

export interface CalloutBox {
  left: number;
  top: number;
  width: number;
  height: number;
  /** True when the callout hangs below its stop. */
  below: boolean;
}

/**
 * Where a callout sits for a stop at `x, y` on the design frame: centred under
 * it, kept inside the side margins, and above the stop when there is no room
 * below. The width is a guess from the label's length, close enough for one
 * weight of Inter.
 */
export function placeCallout(x: number, y: number, label: string): CalloutBox {
  const textW = label.length * CALLOUT_FONT * 0.54;
  const width = Math.min(MAX_W, Math.round(textW + BADGE + 68));
  const lines = Math.max(1, Math.ceil(textW / (MAX_W - BADGE - 68)));
  const height = Math.round(lines * LINE_H + PAD_Y * 2);
  const left = Math.min(
    1080 - MARGIN_X - width,
    Math.max(MARGIN_X, x - width / 2),
  );
  const below = y + GAP + height <= 1920 - MARGIN_BOTTOM;
  return {
    left,
    top: below ? y + GAP : y - GAP - height,
    width,
    height,
    below,
  };
}
