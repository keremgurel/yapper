import { cubicBezier } from "../../runtime/easing";

/**
 * The score-slam recipe of video-shotcraft (Apache-2.0) keeps its frames at
 * 30 fps. These are its beats and its own curves, shared by the card and the
 * burst.
 */
export const FPS = 30;
/** The card starts to fall here, after hanging in front of the camera. */
export const SLAM_AT = 9;
/** The landing frame: ring, shards, sparks, shake and flash all start here. */
export const IMPACT_AT = 15;

export const EASE = {
  /** Shotcraft EASE.snappy, a hard stop. */
  snappy: cubicBezier(0.16, 1, 0.3, 1),
  /** Shotcraft EASE.smooth, for the slow lift while hanging. */
  smooth: cubicBezier(0.65, 0, 0.35, 1),
  /** Shotcraft EASE.swift, for the slow push during the hold. */
  swift: cubicBezier(0.4, 0, 0.2, 1),
  /** Ease-in quad: the fall speeds up until it hits. Ease-out would be setting it down. */
  inQuad: cubicBezier(0.55, 0.085, 0.68, 0.53),
  /** The sparks' very fast start. */
  spark: cubicBezier(0.1, 0.9, 0.2, 1),
  linear: (t: number) => t,
} as const;

/** The same random number for the same seed, every render. */
export const seeded = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
