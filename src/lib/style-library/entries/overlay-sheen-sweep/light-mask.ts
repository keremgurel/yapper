/**
 * The light crosses the plate as a band leaning 20 degrees, like a reflection
 * on glass. These turn its place across the plate into a CSS gradient on the
 * same box, so the band, the lit text and the lit rim line up.
 */

/** The band leans this far from upright; the gradient runs square to it. */
export const LEAN_DEG = 20;
const ANGLE_DEG = 90 + LEAN_DEG;

/**
 * Where a point at `x` (a share of the plate's width, at its middle height)
 * falls along a `ANGLE_DEG` gradient on a `width` x `height` box, in percent.
 */
export function gradientPercent(
  x: number,
  width: number,
  height: number,
): number {
  const a = (ANGLE_DEG * Math.PI) / 180;
  const length = Math.abs(width * Math.sin(a)) + Math.abs(height * Math.cos(a));
  return 50 + ((x - 0.5) * width * Math.sin(a) * 100) / length;
}

/**
 * A mask that is opaque around the light and clear elsewhere. `spread` is
 * how far either side it fades out, as a share of the plate's width.
 */
export function lightMask(
  x: number,
  width: number,
  height: number,
  spread: number,
): string {
  const at = (v: number) => `${gradientPercent(v, width, height).toFixed(2)}%`;
  return `linear-gradient(${ANGLE_DEG}deg, transparent ${at(x - spread)}, #000 ${at(x)}, transparent ${at(x + spread)})`;
}
