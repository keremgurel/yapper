/**
 * The drawn loop as points on the design frame. The recipe traces an exact
 * rounded rectangle from its top edge clockwise; here the same run is made
 * to look drawn by hand: it starts a little inside, ends a little outside,
 * runs on past where it started and leans a few degrees.
 */

export type TraceShape = "round" | "rounded";
export type Point = readonly [number, number];

export interface TraceBox {
  cx: number;
  cy: number;
  width: number;
  height: number;
}

/** How far the line runs past its start, in laps. */
export const OVERSHOOT = 0.09;
const SAMPLES = 180;
const TILT_RAD = (-3 * Math.PI) / 180;
/** The round loop starts at about half past ten, like a hand does. */
const ROUND_START = -0.72 * Math.PI;

/** How big the loop is at `lap` (0 at the start): inside first, outside at the end, with a slow waver. */
export const handScale = (lap: number): number =>
  0.965 +
  (0.07 * lap) / (1 + OVERSHOOT) +
  0.012 * Math.sin(lap * Math.PI * 6 + 0.7);

/** A point on a rounded rectangle centred on 0,0, `u` laps from the top edge just right of the corner, clockwise. */
function roundedRectPoint(u: number, w: number, h: number, r: number): Point {
  const x = -w / 2;
  const y = -h / 2;
  const sx = w - 2 * r;
  const sy = h - 2 * r;
  const arc = (Math.PI * r) / 2;
  let s = (((u % 1) + 1) % 1) * (2 * sx + 2 * sy + 4 * arc);
  const q = (k: number) => (k * Math.PI) / 2;
  const segs: Array<[number, (k: number) => Point]> = [
    [sx, (k) => [x + r + k * sx, y]],
    [arc, (k) => [x + w - r + r * Math.sin(q(k)), y + r - r * Math.cos(q(k))]],
    [sy, (k) => [x + w, y + r + k * sy]],
    [
      arc,
      (k) => [x + w - r + r * Math.cos(q(k)), y + h - r + r * Math.sin(q(k))],
    ],
    [sx, (k) => [x + w - r - k * sx, y + h]],
    [arc, (k) => [x + r - r * Math.sin(q(k)), y + h - r + r * Math.cos(q(k))]],
    [sy, (k) => [x, y + h - r - k * sy]],
    [arc, (k) => [x + r - r * Math.cos(q(k)), y + r - r * Math.sin(q(k))]],
  ];
  for (const [len, at] of segs) {
    if (s <= len) return at(len > 0 ? s / len : 0);
    s -= len;
  }
  return [x + r, y];
}

/** Corner radius of the rounded box: a quarter of its short side. */
export const cornerRadius = (box: TraceBox): number =>
  Math.min(box.width, box.height) * 0.24;

/** The whole loop, start to the end of the overshoot, as evenly spaced laps. */
export function traceLoop(box: TraceBox, shape: TraceShape): Point[] {
  const cos = Math.cos(TILT_RAD);
  const sin = Math.sin(TILT_RAD);
  const r = cornerRadius(box);
  const points: Point[] = [];
  for (let i = 0; i <= SAMPLES; i += 1) {
    const lap = (i / SAMPLES) * (1 + OVERSHOOT);
    const scale = handScale(lap);
    const [bx, by] =
      shape === "round"
        ? [
            (box.width / 2) * Math.cos(ROUND_START + lap * 2 * Math.PI),
            (box.height / 2) * Math.sin(ROUND_START + lap * 2 * Math.PI),
          ]
        : roundedRectPoint(lap, box.width, box.height, r);
    const x = bx * scale;
    const y = by * scale;
    points.push([box.cx + x * cos - y * sin, box.cy + x * sin + y * cos]);
  }
  return points;
}

/** Running length along the points, from 0 at the first. */
export function runningLength(points: readonly Point[]): number[] {
  const out = [0];
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    out.push(out[i - 1] + Math.hypot(bx - ax, by - ay));
  }
  return out;
}

/** The point `p` (0..1) of the way along the loop by length, which is where the SVG dash ends. */
export function pointAt(
  points: readonly Point[],
  lengths: readonly number[],
  p: number,
): Point {
  const total = lengths[lengths.length - 1];
  const target = Math.min(1, Math.max(0, p)) * total;
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < target) i += 1;
  const span = lengths[i] - lengths[i - 1];
  const k = span > 0 ? (target - lengths[i - 1]) / span : 0;
  const [ax, ay] = points[i - 1];
  const [bx, by] = points[i];
  return [ax + (bx - ax) * k, ay + (by - ay) * k];
}

export const svgPath = (points: readonly Point[]): string =>
  `M${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L")}`;
