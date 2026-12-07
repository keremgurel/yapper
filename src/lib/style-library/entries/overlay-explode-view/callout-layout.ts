import { easeOutSettle, ramp } from "../../runtime/easing";
import { easeExit, easeSnappy } from "./explode-motion";

/** The label column on the right of the frame: its left edge, and the band it may use. */
export const COLUMN = { x: 700, top: 600, bottom: 1640, gap: 150 } as const;

export interface Point {
  x: number;
  y: number;
}

/**
 * The row of each label in the column, in the order given. Rows follow
 * their anchors down the frame, keep at least `COLUMN.gap` apart, and the
 * whole column moves up if the last one would run past the bottom.
 */
export function columnRows(anchorYs: readonly number[]): number[] {
  const order = anchorYs.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  const rows: number[] = new Array(anchorYs.length);
  let previous = -Infinity;
  for (const { y, i } of order) {
    const row = Math.max(COLUMN.top, y, previous + COLUMN.gap);
    rows[i] = row;
    previous = row;
  }
  const over = Math.max(0, previous - COLUMN.bottom);
  return rows.map((row) => row - over);
}

/** The middle of the two corners farthest right: the layer's outer edge. */
export function rightEdgeMiddle(corners: readonly Point[]): Point {
  const [a, b] = [...corners].sort((u, v) => v.x - u.x);
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/** A guide from the anchor straight right, then one bend into the label's row. */
export function leaderPath(anchor: Point, rowY: number) {
  const endX = COLUMN.x - 24;
  const kneeX = Math.max(anchor.x + 40, endX - 70);
  const length =
    Math.abs(kneeX - anchor.x) + Math.hypot(endX - kneeX, rowY - anchor.y);
  return {
    d: `M${anchor.x.toFixed(1)},${anchor.y.toFixed(1)} L${kneeX.toFixed(1)},${anchor.y.toFixed(1)} L${endX.toFixed(1)},${rowY.toFixed(1)}`,
    length,
  };
}

export interface CalloutBeats {
  /** 0..1, the guide drawing out from the anchor. */
  draw: number;
  /** 0..1, the label rising into place. */
  rise: number;
  /** 0..1, the label leaving before the layers drop. */
  out: number;
}

/** Label `index` (0 is the top layer) appears in order and leaves top first. */
export function calloutBeats(f: number, index: number): CalloutBeats {
  const start = 52 + index * 6;
  return {
    draw: ramp(f, start, 8, easeOutSettle),
    rise: ramp(f, start + 6, 12, easeSnappy),
    out: ramp(f, 104 + index * 2, 8, easeExit),
  };
}
