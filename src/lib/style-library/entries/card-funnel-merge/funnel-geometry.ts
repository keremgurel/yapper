/**
 * The funnel's paths on its own panel, as plain numbers. The recipe's paths
 * run left to right on a 440 x 240 canvas: a straight lead-in of 96 to where
 * the source rests, then one cubic bend into a single merge point. Here they
 * are turned to run top to bottom, with the flow axis scaled by FLOW so the
 * whole funnel fits a panel under the face.
 */

export const PANEL = { width: 936, height: 600 } as const;
const FLOW = 1.2;
/** Where each path starts, at the top edge of the panel. */
const START_Y = 6;
/** The recipe's straight lead-in of 96, where the source chip rests. */
const LEAD = 96 * FLOW;
export const REST_Y = START_Y + LEAD;
/** The merge point, 258 recipe units of flow past the rest. */
export const MERGE = { x: PANEL.width / 2, y: REST_Y + 258 * FLOW } as const;
/** The recipe's two control points sit 112 and 140 units past the rest. */
const C1 = REST_Y + 112 * FLOW;
const C2 = REST_Y + 140 * FLOW;
const SAMPLES = 800;

export interface Pt {
  x: number;
  y: number;
}

export interface SourcePath {
  /** The SVG path, lead-in plus bend. */
  d: string;
  len: number;
  /** The share of the path where the chip rests: the end of the lead-in. */
  f0: number;
  /** The point at a distance along the path, like `getPointAtLength`. */
  pointAt: (s: number) => Pt;
}

const bend = (x0: number, u: number): Pt => {
  const v = 1 - u;
  return {
    x:
      v * v * v * x0 +
      3 * v * v * u * x0 +
      3 * v * u * u * MERGE.x +
      u * u * u * MERGE.x,
    y:
      v * v * v * REST_Y +
      3 * v * v * u * C1 +
      3 * v * u * u * C2 +
      u * u * u * MERGE.y,
  };
};

/** One source's path from the top edge through its chip at `x0` into the merge point. */
export function sourcePath(x0: number): SourcePath {
  const cum = [0];
  let prev = bend(x0, 0);
  for (let k = 1; k <= SAMPLES; k += 1) {
    const p = bend(x0, k / SAMPLES);
    cum.push(cum[k - 1] + Math.hypot(p.x - prev.x, p.y - prev.y));
    prev = p;
  }
  const len = LEAD + cum[SAMPLES];
  const pointAt = (s: number): Pt => {
    const at = Math.max(0, Math.min(len, s));
    if (at <= LEAD) return { x: x0, y: START_Y + at };
    const target = at - LEAD;
    let lo = 0;
    let hi = SAMPLES;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const i = Math.max(1, lo);
    const a = cum[i - 1];
    const b = cum[i];
    return bend(x0, (i - 1 + (b > a ? (target - a) / (b - a) : 0)) / SAMPLES);
  };
  return {
    d: `M ${x0},${START_Y} L ${x0},${REST_Y} C ${x0},${C1} ${MERGE.x},${C2} ${MERGE.x},${MERGE.y}`,
    len,
    f0: LEAD / len,
    pointAt,
  };
}

/** Space between chip centres: wide for two, tight for four so all fit across. */
const SPACING = [0, 0, 380, 290, 216];

export interface ChipRow {
  xs: number[];
  chipW: number;
}

/** Where `count` chips sit across the top of the panel, centred, and how wide each is. */
export function chipRow(count: number): ChipRow {
  const step = SPACING[count] ?? 216;
  const xs = Array.from(
    { length: count },
    (_, i) => MERGE.x + (i - (count - 1) / 2) * step,
  );
  return { xs, chipW: Math.min(step - 16, 280) };
}
