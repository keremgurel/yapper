/**
 * The source card's motion, with no drawing in it. Seconds on the block's
 * clock: the card rises tipped back and settles flat on a spring, the second
 * card a beat ahead of it, the lines come up in reading order, then the
 * marker sweeps across the key phrase.
 */
import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

const RISE = { damping: 15, stiffness: 150 };
/** How far below its spot the card starts. */
export const RISE_PX = 220;
const TILT = { damping: 11, stiffness: 160 };
export const HIGHLIGHT_AT_S = 1.05;
const HIGHLIGHT_S = 0.6;
/** Starts brisk and eases into the end of the phrase, like a hand with a marker. */
const sweep = cubicBezier(0.3, 0.1, 0.25, 1);

export interface CardPose {
  rise: number;
  tiltXDeg: number;
  tiltZDeg: number;
  scale: number;
  blur: number;
  opacity: number;
}

/** The front card: up from 220 px lower, tipped back 34 degrees, settling flat with a small rock. */
export function cardPose(time: number, delayS = 0): CardPose {
  const t = time - delayS;
  const r = springAt(t, RISE);
  const tilt = springAt(t, TILT);
  return {
    rise: lerp(RISE_PX, 0, r),
    tiltXDeg: lerp(34, 0, tilt),
    tiltZDeg: lerp(-5, 0, tilt),
    scale: lerp(0.9, 1, r),
    blur: 10 * (1 - ramp(t, 0, 0.45, easeOutSettle)),
    opacity: ramp(t, 0, 0.16, clamp01),
  };
}

/** The second card comes up 0.08 s ahead of the front one. */
export const backCardPose = (time: number): CardPose => cardPose(time, -0.08);

/** Header, headline, quote: each rises out of soft focus in turn. */
export const lineReveal = (time: number, index: number): number =>
  ramp(time, 0.16 + index * 0.1, 0.5);

/** How much of the phrase the marker has covered, 0..1. */
export const highlightAt = (time: number): number =>
  sweep(clamp01((time - HIGHLIGHT_AT_S) / HIGHLIGHT_S));

/** A slow 1.5% push over the hold so the settled card is not frozen. */
export const push = (time: number): number =>
  1 + 0.015 * ramp(time, 0.8, 4, cubicBezier(0.4, 0, 0.2, 1));
