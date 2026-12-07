import { clamp01, cubicBezier, ramp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/**
 * The dial's one parameter over time, read in frames at 30 fps. 0 is the
 * start value, 1 the end value, where it settles. Every number, block position, mark
 * and badge on screen is derived from this, so they can never drift apart.
 */
export const FPS = 30;
export const DURATION_F = 150;

export const swift = cubicBezier(0.4, 0, 0.2, 1);
export const snappy = cubicBezier(0.16, 1, 0.3, 1);
const smooth = cubicBezier(0.65, 0, 0.35, 1);

export const PRE_START = 22;
export const PRE_END = 32;
export const GROW_END = 66;
export const HOLD_END = 86;
/** The wind back before the turn: a 12 to 6 retract on a 12 to 104 travel. */
export const PRE = -6 / 92;
/** The turn pulls 10% past the end, holds, then springs back onto the end. */
export const PEAK = 1.1;
/** The spring's dip below the end is squeezed, as the card squeezes its dip. */
const OVERSHOOT_K = 0.45;

export function dialAt(f: number): number {
  if (f < PRE_END) return PRE * ramp(f, PRE_START, PRE_END - PRE_START, swift);
  if (f < HOLD_END) {
    return PRE + (PEAK - PRE) * ramp(f, PRE_END, GROW_END - PRE_END, swift);
  }
  const s = springAt((f - HOLD_END) / FPS, {
    damping: 9,
    stiffness: 80,
    mass: 1.1,
  });
  return PEAK - (PEAK - 1) * (s > 1 ? 1 + (s - 1) * OVERSHOOT_K : s);
}

/** Dial travel per frame. */
export const dialVelocity = (f: number) => dialAt(f + 0.5) - dialAt(f - 0.5);

/** How fast the dial is turning, 0 to 1, the gate for the tick pulse. */
export const movingAt = (f: number) =>
  clamp01(Math.abs(dialVelocity(f)) / (1.2 / 92));

/** How hot the readout is, 0 to 1, with about 6 frames of afterglow once it stops. */
export function heatAt(f: number): number {
  let hot = 0;
  for (let k = 0; k <= 6; k += 1) {
    const speed = clamp01(Math.abs(dialVelocity(f - k)) / (1.5 / 92));
    hot = Math.max(hot, speed * (1 - k / 7));
  }
  return hot;
}

/** A 6% scale pulse each time the value crosses a step, only while turning. */
export const tickPulse = (value: number, step: number, moving: number) =>
  1 + 0.06 * Math.abs(Math.sin((Math.PI * value) / step)) * moving;

/** The whole group pushes in 2.5% over the five seconds. */
export const cameraPush = (f: number) =>
  1 + 0.025 * ramp(f, 0, DURATION_F, smooth);

/** A Remotion style spring that starts `delay` frames in. */
export const springFrom = (
  f: number,
  delay: number,
  config: { damping: number; stiffness: number },
) => springAt((f - delay) / FPS, config);
