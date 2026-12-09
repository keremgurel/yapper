/**
 * The timeline of the scan bracket, with no drawing in it. Seconds on the
 * block's clock: the phrase arrives out of focus, four brackets fly in from
 * wide and snap shut around it, a scan line passes once and leaves the
 * phrase sharp behind it, then a tag pops at the top left bracket.
 */
import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

export const FLY_AT_S = 0.08;
export const LOCK_S = 0.46;
const SCAN_AT_S = 0.64;
const SCAN_S = 0.6;
export const TAG_AT_S = 1.28;
const IDLE_AT_S = 1.7;
/** How far out each bracket starts, in design pixels along its diagonal. */
export const FLY_PX = 300;
const BOUNCE_PX = 18;
/** Ease-in: the brackets speed up until they hit, so the lock reads as a snap. */
const easeInQuad = cubicBezier(0.55, 0.085, 0.68, 0.53);
const sweep = cubicBezier(0.45, 0, 0.3, 1);

/** The phrase arrives soft and a little big, before the brackets lock. */
export function textArrive(time: number): { scale: number; opacity: number } {
  const p = ramp(time, 0, 0.42, easeOutSettle);
  return { scale: lerp(1.1, 1, p), opacity: p };
}

export interface BracketPose {
  /** Distance out from the locked corner, in px. Negative is past it, inward. */
  out: number;
  opacity: number;
  blur: number;
}

/**
 * The brackets: ease-in from 300 px out to the corner, then a quick damped
 * bounce 18 px past it and back, then a slow 4 px breath while they hold.
 */
export function bracketPose(time: number): BracketPose {
  if (time < LOCK_S) {
    const p = ramp(time, FLY_AT_S, LOCK_S - FLY_AT_S, easeInQuad);
    return {
      out: FLY_PX * (1 - p),
      opacity: ramp(time, FLY_AT_S, 0.14, clamp01),
      blur: 8 * (1 - p),
    };
  }
  const dt = time - LOCK_S;
  const bounce = -BOUNCE_PX * Math.exp(-dt * 11) * Math.sin(dt * 38);
  const idle =
    ramp(time, IDLE_AT_S, 0.6) *
    4 *
    Math.sin(((time - IDLE_AT_S) / 2.2) * Math.PI * 2);
  return { out: bounce + idle, opacity: 1, blur: 0 };
}

/** The flash on lock: brackets go to white and a faint tint fills the box. */
export const lockFlash = (time: number): number =>
  time < LOCK_S ? 0 : Math.exp(-(time - LOCK_S) * 9);

/**
 * Where the scan line is, top to bottom as a share of the box, or null
 * before it starts and after it has gone.
 */
export function scanAt(time: number): number | null {
  const t = (time - SCAN_AT_S) / SCAN_S;
  if (t < 0 || t > 1.15) return null;
  return lerp(-0.08, 1.08, sweep(clamp01(t)));
}

/** How much of the phrase is sharp: everything above the scan line, all of it after. */
export function resolvedTo(time: number): number {
  if (time < SCAN_AT_S) return -0.1;
  const at = scanAt(time);
  return at === null ? 1.2 : at;
}

/** The scan line fades in at the top and out past the bottom. */
export const scanOpacity = (at: number): number =>
  clamp01((at + 0.08) / 0.12) * clamp01((1.08 - at) / 0.1 + 0.2);

/** The tag pops from 0.4 of its size off the bracket's corner, with an overshoot. */
export function tagPop(time: number): { scale: number; opacity: number } {
  return {
    scale: lerp(
      0.4,
      1,
      springAt(time - TAG_AT_S, { damping: 12, stiffness: 300 }),
    ),
    opacity: ramp(time, TAG_AT_S, 0.1, clamp01),
  };
}
