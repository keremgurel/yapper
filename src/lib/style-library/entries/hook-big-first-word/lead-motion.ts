import { clamp01, cubicBezier, ramp } from "../../runtime/easing";

/**
 * The motion of the big first word, as plain functions of the block's clock
 * in seconds. Frame counts are the recipe's at 30 fps.
 */

const F = 1 / 30;
export const INITIAL_SCALE = 2.3;
const PUSH = 1.06;
const INTRO_S = 6 * F;
const HOLD_S = 12 * F;
const RECEDE_S = 12 * F;
const SLIDE_S = 24 * F;
const WORD_DELAY_S = 6 * F;
const WORD_STAGGER_S = 4 * F;
const WORD_S = 12 * F;
const WORD_FADE_S = 2 * F;
/** How far right of its slot a following word starts, in ems. */
export const WORD_PUSH_EM = 0.5;
const LIFT_START_S = 32 * F;
const LIFT_S = 14 * F;
/** The settled hook sits this far above where it assembled. */
export const LIFT_PX = 56;
/** The sub line rises this far as it fades in. */
export const SUB_RISE_PX = 16;

/** Slows into the peak and hangs there while the word keeps coming closer. */
const pushEase = cubicBezier(0.25, 1, 0.5, 1);
/** One curve for the shrink and the slide, so they read as a single move. */
const zoomEase = cubicBezier(0.5, 0, 0.05, 1);
/** Quick start, long soft landing in the slot. */
const wordEase = cubicBezier(0.22, 0.8, 0.36, 1);
const outCubic = (t: number) => 1 - (1 - clamp01(t)) ** 3;

/**
 * Scale of the whole line about the first word: the push and the shrink are
 * added, not switched, so there is no break in speed between them.
 */
export function lineScale(time: number, initial = INITIAL_SCALE): number {
  const peak = initial * PUSH;
  return (
    initial +
    (peak - initial) * ramp(time, 0, HOLD_S, pushEase) +
    (1 - peak) * ramp(time, HOLD_S, RECEDE_S, zoomEase)
  );
}

/** 1 while the first word is centred on the frame, 0 once the line is in place. */
export const slideLeft = (time: number): number =>
  1 - ramp(time, HOLD_S, SLIDE_S, zoomEase);

export const leadOpacity = (time: number): number => clamp01(time / INTRO_S);

/**
 * Soft focus on the line: the first word arrives out of focus, and the
 * shrink blurs in step with its speed, back to sharp once it stops.
 */
export function lineBlur(time: number, initial = INITIAL_SCALE): number {
  const intro = (8 / initial) * (1 - outCubic(time / INTRO_S));
  const speed = Math.abs(
    lineScale(time + F / 2, initial) - lineScale(time - F / 2, initial),
  );
  return Math.min(3.5, speed * 10) + intro;
}

/** A following word (index 1 and up, in reading order) pushed into its slot. */
export function wordPush(time: number, index: number) {
  const start = HOLD_S + WORD_DELAY_S + (index - 1) * WORD_STAGGER_S;
  return {
    opacity: ramp(time, start, WORD_FADE_S, clamp01),
    offsetEm: WORD_PUSH_EM * (1 - ramp(time, start, WORD_S, wordEase)),
  };
}

/** The hook rises and the sub line comes in over the same window. */
export const lift = (time: number): number =>
  ramp(time, LIFT_START_S, LIFT_S, outCubic);
