/**
 * The timeline's motion, with no drawing in it. Seconds on the block's clock
 * and pixels along the timeline. The card lands, then for each stop the line
 * draws on from the last one while the view pans with it, and the stop pops
 * up when the line reaches it. The step between stops stretches to fill the
 * clip, leaving a hold on the last stop.
 */
import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/** Room between stops along the line. */
export const SPACING = 420;
/** The first stop pops once the card has landed. */
const FIRST_AT_S = 0.4;
/** The hold on the last stop before the exit. */
const HOLD_S = 1.4;
const MIN_STEP_S = 0.7;
const MAX_STEP_S = 1.2;
/** The pan and the drawing take this share of each step; the rest is a hold on the stop. */
const MOVE_SHARE = 0.62;
/** Slow off the last stop, quick in the middle, a long settle onto the next. */
const pan = cubicBezier(0.55, 0, 0.2, 1);

/** Seconds from one stop to the next, stretched to fill the clip. */
export function stepS(durationS: number, count: number): number {
  if (count <= 1) return MAX_STEP_S;
  const room = (durationS - FIRST_AT_S - HOLD_S) / (count - 1);
  return Math.max(MIN_STEP_S, Math.min(MAX_STEP_S, room));
}

/** When stop `index` is reached. */
export const arriveS = (index: number, step: number): number =>
  FIRST_AT_S + index * step;

/** Where along the line the camera is: the stop being reached, eased in between. */
export function cameraX(time: number, count: number, step: number): number {
  let x = 0;
  for (let i = 1; i < count; i += 1) {
    const move = step * MOVE_SHARE;
    x += SPACING * ramp(time, arriveS(i, step) - move, move, pan);
  }
  return x;
}

/**
 * The tip of the drawn line. It leads the camera a little, so the stop is
 * reached just before the view settles on it.
 */
export function lineHead(time: number, count: number, step: number): number {
  let x =
    -SPACING * 0.6 * (1 - ramp(time, 0.1, FIRST_AT_S - 0.1, easeOutSettle));
  for (let i = 1; i < count; i += 1) {
    const move = step * MOVE_SHARE;
    x += SPACING * ramp(time, arriveS(i, step) - move, move * 0.92, pan);
  }
  return x;
}

export interface StopState {
  /** The node's pop, 0 to 1 with an overshoot. */
  pop: number;
  /** The date and label rising in, 0..1. */
  reveal: number;
  /** 1 while this is the stop being talked about, 0 once the next one pops. */
  current: number;
}

export function stopState(
  time: number,
  index: number,
  count: number,
  step: number,
): StopState {
  const at = arriveS(index, step) - 0.04;
  // Stays lit through the pan and hands over as the next stop pops, so there
  // is always one stop to read.
  const next = index < count - 1 ? arriveS(index + 1, step) - 0.12 : Infinity;
  return {
    pop: springAt(time - at, { damping: 10, stiffness: 300 }),
    reveal: ramp(time, at, 0.5, easeOutSettle),
    current:
      ramp(time, at, 0.25, clamp01) *
      (1 - ramp(time, next, 0.35, easeOutSettle)),
  };
}

/** The card lands from 80 px lower, a little small and soft. */
export function cardPose(time: number): {
  rise: number;
  scale: number;
  blur: number;
  opacity: number;
} {
  const p = ramp(time, 0, 0.5, easeOutSettle);
  return {
    rise: lerp(80, 0, p),
    scale: lerp(0.95, 1, p),
    blur: 12 * (1 - p),
    opacity: ramp(time, 0, 0.25, clamp01),
  };
}
