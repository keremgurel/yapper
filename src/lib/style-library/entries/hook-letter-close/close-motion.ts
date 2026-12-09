import { clamp01, cubicBezier, ramp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/**
 * The tracking close, as plain functions of the block's clock in seconds.
 * The letters start spread wide and soft, then a spring pulls them together:
 * it runs a little past tight, so the word squeezes and relaxes into place.
 */

/** The spread holds this long, so the viewer sees the gaps before they close. */
export const CLOSE_START_S = 0.22;
/** About 7% overshoot, settled in roughly 0.6 s. */
const CLOSE_SPRING = { damping: 14, stiffness: 120 };
/** Letters fade in from the middle outwards across this window. */
const LETTER_FADE_SPAN_S = 0.22;
const LETTER_FADE_S = 0.16;
const BLUR_PX = 14;
const START_SCALE = 1.07;
export const SUB_START_S = 0.9;
const SUB_S = 0.5;
export const SUB_RISE_PX = 22;
const SUB_BLUR_PX = 10;

const focusEase = cubicBezier(0.3, 0, 0.2, 1);
const subEase = cubicBezier(0.22, 1, 0.36, 1);

/** 1 fully spread, 0 tight. Dips a little below 0 as the spring overshoots. */
export const spread = (time: number): number =>
  1 - springAt(time - CLOSE_START_S, CLOSE_SPRING);

/** Close progress for blur and scale: the spring, held at 1 past its overshoot. */
const closed = (time: number): number => clamp01(1 - spread(time));

/** Letter `index` of `count`: the middle letters show first, the outer ones just after. */
export function letterOpacity(
  time: number,
  index: number,
  count: number,
): number {
  const middle = (count - 1) / 2;
  const fromMiddle = middle > 0 ? Math.abs(index - middle) / middle : 0;
  return ramp(time, fromMiddle * LETTER_FADE_SPAN_S, LETTER_FADE_S, clamp01);
}

/** Blur in screen pixels, cleared as the letters close. */
export const wordBlur = (time: number): number =>
  BLUR_PX * (1 - focusEase(closed(time)));

export const wordScale = (time: number): number =>
  START_SCALE + (1 - START_SCALE) * closed(time);

/** The sub line's progress in, 0 to 1. */
export const subIn = (time: number): number =>
  ramp(time, SUB_START_S, SUB_S, subEase);

export const subBlur = (time: number): number =>
  SUB_BLUR_PX * (1 - subIn(time));
