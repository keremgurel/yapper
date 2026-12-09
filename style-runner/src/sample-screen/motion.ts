import { Easing, interpolate } from "remotion";

export const easeOut = Easing.bezier(0.22, 1, 0.36, 1);

/** 0 to 1 over [from, to] seconds, eased, held at both ends. */
export function progress(t: number, from: number, to: number): number {
  return interpolate(t, [from, to], [0, 1], {
    easing: easeOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/** A short springy settle: overshoots a little, then rests at 1. */
export function settle(t: number, from: number, duration = 0.7): number {
  const p = Math.min(1, Math.max(0, (t - from) / duration));
  if (p === 0) return 0;
  return 1 - Math.exp(-6 * p) * Math.cos(7 * p);
}

/** A slow, endless drift for things in the background, in pixels. */
export function drift(t: number, phase: number, amount: number): number {
  return Math.sin((t / 6) * Math.PI * 2 + phase) * amount;
}
