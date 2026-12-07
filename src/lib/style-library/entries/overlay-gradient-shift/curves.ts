import { clamp01, cubicBezier } from "../../runtime/easing";

/** The recipe's curves, as plain functions of 0..1. */
export const swift = cubicBezier(0.4, 0, 0.2, 1);
export const smooth = cubicBezier(0.65, 0, 0.35, 1);
export const snappy = cubicBezier(0.16, 1, 0.3, 1);
export const exit = cubicBezier(0.7, 0, 0.84, 0);
/** Slow start, long tail: the ring turns slower and slower until it rests. */
export const slowTail = cubicBezier(0.45, 0, 0.2, 1);

export const inQuad = (t: number): number => clamp01(t) ** 2;
export const outQuad = (t: number): number => {
  const x = clamp01(t);
  return x * (2 - x);
};
export const inOutQuad = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : -1 + (4 - 2 * x) * x;
};
export const outCubic = (t: number): number => 1 - (1 - clamp01(t)) ** 3;
export const outQuint = (t: number): number => 1 - (1 - clamp01(t)) ** 5;
