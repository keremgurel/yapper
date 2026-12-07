/**
 * The timing of the pill swap in seconds, with no drawing in it. Technique
 * from the pill-chip-slot-cycle-handled card of video-shotcraft
 * (Apache-2.0): on a 5 second clip the swaps start at 0.25, 0.47 and 0.69
 * of the way through and each takes 0.12 of it, on an in-out cubic.
 */
import { clamp01, easeOutSettle, lerp, ramp } from "../../runtime/easing";

/** The recipe's 150 frame clip at 30 fps, which its fractions are of. */
const RECIPE_S = 5;
export const FIRST_SWAP_S = 0.25 * RECIPE_S;
export const STEP_S = 0.22 * RECIPE_S;
export const SWAP_S = 0.12 * RECIPE_S;
/** The rest after the last swap, so the last word is read before the exit. */
export const TAIL_S = RECIPE_S - (0.69 + 0.12) * RECIPE_S;
/** Below this share of the recipe's pace a word cannot be read in its rest. */
export const MIN_PACE = 0.65;
export const ENTER_S = 0.4;
export const EXIT_S = 0.2;

/** Both ends eased, like a wheel starting and coming to rest. */
export const inOutCubic = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
};

export interface SwapTiming {
  firstS: number;
  stepS: number;
  swapS: number;
}

/** The recipe's pace, sped up evenly (down to 0.65 of it) when the clip is too short for every word. */
export function swapTiming(wordCount: number, durationS: number): SwapTiming {
  const swaps = Math.max(0, wordCount - 1);
  const need = FIRST_SWAP_S + Math.max(0, swaps - 1) * STEP_S + SWAP_S + TAIL_S;
  const pace =
    swaps === 0 ? 1 : Math.min(1, Math.max(MIN_PACE, durationS / need));
  return {
    firstS: FIRST_SWAP_S * pace,
    stepS: STEP_S * pace,
    swapS: SWAP_S * pace,
  };
}

/** How far the wheel has turned at `time`: 0 on the first word, 1 on the second, fractions in between. */
export function wheelPosition(
  time: number,
  wordCount: number,
  timing: SwapTiming,
): number {
  let pos = 0;
  for (let i = 0; i < wordCount - 1; i += 1) {
    pos += ramp(
      time,
      timing.firstS + i * timing.stepS,
      timing.swapS,
      inOutCubic,
    );
  }
  return pos;
}

/** The pill's width at `pos`, eased from one word's measured width to the next so the sentence is pushed, never jumps. */
export function pillWidthAt(pos: number, widths: readonly number[]): number {
  if (widths.length === 0) return 0;
  const last = widths.length - 1;
  const index = Math.min(last, Math.max(0, Math.floor(pos)));
  return lerp(widths[index], widths[Math.min(index + 1, last)], pos - index);
}

export interface GhostState {
  /** The word nearest the pill; its neighbours are the ghosts. */
  near: number;
  /** How far the ghosts have drifted, in pill heights: half the speed of the wheel. */
  drift: number;
  /** The ghosts' opacity as a share of their full value: faintest mid swap. */
  settle: number;
}

export function ghostState(pos: number): GhostState {
  const near = Math.round(pos);
  const off = pos - near;
  return {
    near,
    drift: off * 0.5,
    settle: 0.4 + (1 - Math.min(1, Math.abs(off) * 3)) * 0.6,
  };
}

/** The whole line rising out of a soft blur, which the recipe does not need on a still page. */
export function lineArrival(time: number) {
  const t = ramp(time, 0, ENTER_S, easeOutSettle);
  return { t, y: (1 - t) * 40, blur: t < 0.98 ? (1 - t) * 8 : 0 };
}
