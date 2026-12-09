import { clamp01, easeOutSettle, ramp } from "../../runtime/easing";

/**
 * How the tape moves. It is already flying when it appears, as if flicked,
 * and brakes onto the value like a damped spring with a little overshoot:
 * a closed-form oscillator that starts at 1 (five major steps short of the
 * value) moving toward 0 (the value) at speed V0.
 */
const ZETA = 0.85;
const OMEGA = 4;
/** Starting speed, in shares of the distance per second. Fast, so it reads as a flick. */
const V0 = 4;
const DECAY = ZETA * OMEGA;
const OMEGA_D = OMEGA * Math.sqrt(1 - ZETA * ZETA);
const B = (DECAY - V0) / OMEGA_D;

/** Major steps the tape travels before it lands. */
export const TRAVEL_MAJORS = 5;

/** 1 at the start, 0 on the value, slightly under 0 at the overshoot. */
export function remaining(time: number): number {
  const t = Math.max(0, time);
  return (
    Math.exp(-DECAY * t) * (Math.cos(OMEGA_D * t) + B * Math.sin(OMEGA_D * t))
  );
}

/** The time derivative of `remaining`, for the motion blur. */
export function remainingSpeed(time: number): number {
  const h = 1 / 240;
  return (remaining(time + h) - remaining(time - h)) / (2 * h);
}

/** Seconds at which the tape is close enough to rest for the big value to land. */
export const SETTLED_S = 1.05;

export interface Shown {
  opacity: number;
  rise: number;
  blur: number;
  scale: number;
}

/** The tape and its pointer: up out of soft focus in a third of a second. */
export function tapeShown(time: number): Shown {
  const p = ramp(time, 0, 0.4, easeOutSettle);
  return {
    opacity: clamp01(p * 1.5),
    rise: 40 * (1 - p),
    blur: 10 * (1 - p),
    scale: 1,
  };
}

/** The big value above the pointer: in as the tape brakes, 12% big and soft, landing crisp. */
export function readoutShown(time: number): Shown {
  const p = ramp(time, SETTLED_S - 0.35, 0.6, easeOutSettle);
  return {
    opacity: clamp01(p * 1.6),
    rise: 26 * (1 - p),
    blur: 14 * (1 - p),
    scale: 1.12 - 0.12 * p,
  };
}

/** The label under the tape, after the value. */
export function labelShown(time: number): Shown {
  const p = ramp(time, SETTLED_S - 0.05, 0.6, easeOutSettle);
  return {
    opacity: clamp01(p * 1.4),
    rise: 24 * (1 - p),
    blur: 10 * (1 - p),
    scale: 1,
  };
}
