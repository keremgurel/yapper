/**
 * The timeline of the versus cards, with no drawing in it. Seconds on the
 * block's clock: both cards fly in from the sides, speeding up, collide in
 * the middle with a squash, a flash and a ring while the badge punches in,
 * bounce apart into place, then the winner lights up and the loser dims.
 */
import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";
import { springAt } from "../../runtime/spring";
import { CARD_GAP } from "./card-layout";

const FLY_AT_S = 0.04;
export const IMPACT_S = 0.4;
export const VERDICT_S = 1.45;
const CHECK_AT_S = 1.62;
/** How far off the side each card starts. */
export const FLY_PX = 780;
/** At the collision the cards touch: each has moved half the gap past its spot. */
const TOUCH_PX = CARD_GAP / 2;
const easeInQuad = cubicBezier(0.55, 0.085, 0.68, 0.53);

export interface CardPose {
  /** Sideways offset toward the middle, in px: positive is inward. */
  inward: number;
  skewDeg: number;
  blur: number;
  opacity: number;
  squashX: number;
  squashY: number;
  shakeY: number;
}

/**
 * One card's pose. Both cards share it, mirrored. Before impact: ease-in from
 * 780 px out to touching. After: a damped bounce back past its spot and in.
 */
export function cardPose(time: number): CardPose {
  if (time < IMPACT_S) {
    const p = ramp(time, FLY_AT_S, IMPACT_S - FLY_AT_S, easeInQuad);
    return {
      inward: lerp(-FLY_PX, TOUCH_PX, p),
      skewDeg: 12 * p * (1 - p) * 4 * 0.8,
      blur: 10 * (1 - p),
      opacity: ramp(time, FLY_AT_S, 0.1, clamp01),
      squashX: 1,
      squashY: 1,
      shakeY: 0,
    };
  }
  const dt = time - IMPACT_S;
  const squash = Math.exp(-dt * 22);
  return {
    inward:
      TOUCH_PX * Math.exp(-dt * 16) -
      34 * Math.exp(-dt * 7) * Math.sin(dt * 15),
    skewDeg: 0,
    blur: 0,
    opacity: 1,
    squashX: 1 - 0.07 * squash,
    squashY: 1 + 0.045 * squash,
    shakeY: dt < 0.16 ? 9 * Math.exp(-dt * 18) * Math.cos(dt * 90) : 0,
  };
}

/** The badge: falls in from 2.4 times its size, turned, then springs to rest. */
export function badgePose(time: number): {
  scale: number;
  rotateDeg: number;
  opacity: number;
} {
  const at = IMPACT_S - 0.06;
  const drop = ramp(time, at, 0.1, easeInQuad);
  const settle = springAt(time - at - 0.1, { damping: 10, stiffness: 300 });
  return {
    scale: time < at + 0.1 ? lerp(2.4, 0.86, drop) : lerp(0.86, 1, settle),
    rotateDeg: lerp(-24, 0, time < at + 0.1 ? drop * 0.6 : 0.6 + 0.4 * settle),
    opacity: ramp(time, at, 0.05, clamp01),
  };
}

/** The flash at the collision, 1 on impact and gone in about a quarter second. */
export const flashAt = (time: number): number =>
  time < IMPACT_S ? 0 : Math.exp(-(time - IMPACT_S) * 12);

/** The shock ring: diameter and opacity, or null once it has gone. */
export function ringAt(
  time: number,
): { diameter: number; opacity: number } | null {
  const dt = time - IMPACT_S;
  if (dt < 0 || dt > 0.5) return null;
  return {
    diameter: lerp(180, 1040, easeOutSettle(dt / 0.5)),
    opacity: 0.9 * (1 - dt / 0.5),
  };
}

export interface VerdictPose {
  scale: number;
  /** 0..1: how lit (winner) or dimmed (loser) the card is. */
  amount: number;
}

/** The winner grows 5% on a spring and lights up; the loser shrinks and dims. */
export function verdict(time: number, winner: boolean): VerdictPose {
  const lit = ramp(time, VERDICT_S, 0.4, easeOutSettle);
  const s = springAt(time - VERDICT_S, { damping: 13, stiffness: 220 });
  return winner
    ? { scale: lerp(1, 1.05, s), amount: lit }
    : { scale: lerp(1, 0.94, lit), amount: lit };
}

/** The check on the winner: pops from nothing past full size, turning upright. */
export function checkPop(time: number): { scale: number; rotateDeg: number } {
  const s = springAt(time - CHECK_AT_S, { damping: 11, stiffness: 320 });
  return { scale: s, rotateDeg: lerp(-40, 0, s) };
}
