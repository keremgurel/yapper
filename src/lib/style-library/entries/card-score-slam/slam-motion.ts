import { clamp01, easeOutSettle, lerp, ramp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";
import { EASE, FPS, IMPACT_AT, SLAM_AT, seeded } from "./timing";

const spring = (
  frame: number,
  at: number,
  damping: number,
  stiffness: number,
) => (frame < at ? 0 : springAt((frame - at) / FPS, { damping, stiffness }));

export interface CardPose {
  /** Uniform scale: 2.75 in front of the camera, 0.965 on impact, 1 at rest. */
  scale: number;
  /** Extra squash on landing, around the card's bottom edge. */
  squashX: number;
  squashY: number;
  rotateDeg: number;
  dy: number;
  opacity: number;
  /** Depth of field: the nearer the camera, the softer. */
  blurPx: number;
  /** 0 on the page, 1 at the top of the hang. Drives the shadow. */
  height: number;
}

/** The card: hang 0 to 9, fall 9 to 15 with ease-in, spring back from 15. */
export function cardPose(frame: number): CardPose {
  const hover = ramp(frame, 0, SLAM_AT, EASE.smooth);
  const drop = ramp(frame, SLAM_AT, IMPACT_AT - SLAM_AT, EASE.inQuad);
  const landed = frame >= IMPACT_AT;
  const scale = landed
    ? lerp(0.965, 1, spring(frame, IMPACT_AT, 14, 260))
    : lerp(lerp(2.75, 2.6, hover), 0.965, drop);
  // From impact-burst-kit: three frames of squash, then a spring back.
  const squash = !landed
    ? 0
    : frame < IMPACT_AT + 3
      ? ramp(frame, IMPACT_AT, 3)
      : 1 - spring(frame, IMPACT_AT + 3, 12, 320);
  const height = clamp01((scale - 1) / 1.75);
  return {
    scale,
    squashX: 1 + 0.06 * squash,
    squashY: 1 - 0.085 * squash,
    rotateDeg: lerp(5, 0, drop),
    dy: landed ? 0 : lerp(-40 - 30 * hover, 0, drop),
    // Half see-through while hanging, so the take shows behind it.
    opacity: ramp(frame, 0, 6, easeOutSettle) * lerp(0.6, 1, drop),
    blurPx: height * 10,
    height,
  };
}

/** The second landings after the card: number at +3, label at +6, line under the number at +13. */
export function followers(frame: number) {
  return {
    numberScale: lerp(1.16, 1, spring(frame, IMPACT_AT + 3, 13, 300)),
    labelScale: lerp(1.16, 1, spring(frame, IMPACT_AT + 6, 13, 300)),
    labelOpacity: ramp(frame, IMPACT_AT + 6, 4),
    underline: ramp(frame, IMPACT_AT + 13, 14, EASE.snappy),
  };
}

/** 18 px shake for 5 frames, decaying, mostly vertical, the first frame straight down. */
export function shake(frame: number): { x: number; y: number } {
  const f = Math.floor(frame);
  const t = f - IMPACT_AT;
  if (t < 0 || t >= 5) return { x: 0, y: 0 };
  const amp = 18 * Math.exp(-t * 0.85);
  return {
    x: amp * 0.4 * (seeded(f * 7 + 1) * 2 - 1),
    y: amp * (t === 0 ? 1 : seeded(f * 13 + 2) * 2 - 1),
  };
}

const FLASH = [0.22, 0.12, 0.04];

/** The white flash on the landing frame and the two after it. */
export const flash = (frame: number): number =>
  FLASH[Math.floor(frame) - IMPACT_AT] ?? 0;

/** A 2% push over the hold, so the settled card is not frozen. */
export const push = (frame: number): number =>
  1 + 0.02 * ramp(frame, IMPACT_AT, 120, EASE.swift);
