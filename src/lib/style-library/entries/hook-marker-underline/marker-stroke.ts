/**
 * The marker's outline as one SVG path, from the recipe's buildStroke: a
 * centre line that climbs from left to right with a slow wave and a little
 * jitter, and a width that is thin at the touch-down, full in the middle and
 * tapered at the lift. The same seed always draws the same stroke.
 */

/** The recipe's stroke box, in its own units. The box is stretched to the marked words. */
export const STROKE_LEN = 252;
export const STROKE_HEIGHT = 44;
const SEED = 77;
const SAMPLES = 40;

export const mulberry32 = (seed: number) => {
  let a = seed;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** The centre line at `t` (0..1) along the stroke: low on the left, high on the right. */
export const centreLine = (t: number, wobble: number): number =>
  19 - t * 9 + Math.sin(t * Math.PI * 1.6 + 0.4) * 2.6 + wobble * 1.6;

/** The pen width at `t`: thin touch-down, full middle, tapered lift, never under 2.2. */
export const penWidth = (t: number, wobble: number): number =>
  Math.max(
    2.2,
    14 +
      Math.sin(t * Math.PI) * 6 -
      Math.max(0, t - 0.86) * 46 -
      Math.max(0, 0.06 - t) * 70 +
      wobble * 3,
  );

export function strokePath(seed = SEED): string {
  const rand = mulberry32(seed);
  const wobble = Array.from({ length: SAMPLES + 1 }, () => rand() - 0.5);
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= SAMPLES; i += 1) {
    const t = i / SAMPLES;
    const x = (t * STROKE_LEN).toFixed(1);
    const mid = centreLine(t, wobble[i]);
    const w = penWidth(t, wobble[i]);
    top.push(`${x},${(mid - w / 2).toFixed(1)}`);
    bottom.push(`${x},${(mid + w / 2).toFixed(1)}`);
  }
  return `M${top.join("L")}L${bottom.reverse().join("L")}Z`;
}
