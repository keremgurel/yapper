import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";

/**
 * The timeline of the stat roll, with no drawing in it. Everything starts
 * soft and resolves: the words drift in out of blur from either side and
 * the number counts up while it pulls into focus, so it is sharp the moment
 * it lands on its value.
 */

/** Fast out, very long settle: the count races through the low numbers and creeps onto the last ones. */
const countEase = cubicBezier(0.2, 0.7, 0.22, 1);

export const BEFORE_AT = 0.05;
export const NUMBER_AT = 0.15;
/** How long the count takes from zero to the value. */
export const COUNT_S = 1.8;
export const AFTER_AT = 0.95;
const WORD_S = 0.7;
/** The focus pull ends a little before the count, so the last ticks are already sharp. */
const FOCUS_S = 1.55;

/** Seconds at which the number lands on its value. */
export const LANDED_S = NUMBER_AT + COUNT_S;

export interface Pose {
  opacity: number;
  x: number;
  scale: number;
  blur: number;
}

/** A side word drifting in from `side` (-1 left, 1 right), out of blur. */
export function wordPose(time: number, side: -1 | 1): Pose {
  const p = ramp(time, side < 0 ? BEFORE_AT : AFTER_AT, WORD_S, easeOutSettle);
  return {
    opacity: clamp01(p * 1.3),
    x: side * 46 * (1 - p),
    scale: 1,
    blur: 14 * (1 - p),
  };
}

/** The number: 16% too big and 18 px soft at first, crisp and at size as it lands. */
export function numberPose(time: number): Pose {
  const focus = ramp(time, NUMBER_AT, FOCUS_S, easeOutSettle);
  return {
    opacity: ramp(time, NUMBER_AT, 0.3, clamp01),
    x: 0,
    scale: lerp(1.16, 1, focus),
    blur: 18 * (1 - focus),
  };
}

/** How far the count has gone, 0 to 1. */
export const countAt = (time: number): number =>
  ramp(time, NUMBER_AT, COUNT_S, countEase);

/** A 2.5% push once everything has landed, so the held line is not frozen. */
export const holdPush = (time: number): number =>
  1 + 0.025 * ramp(time, LANDED_S, 4, cubicBezier(0.4, 0, 0.6, 1));
