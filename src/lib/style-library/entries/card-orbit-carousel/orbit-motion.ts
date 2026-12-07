import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  ramp,
} from "../../runtime/easing";

/**
 * The turning ring as plain numbers. Technique from the carousel-3d card of
 * video-shotcraft (Apache-2.0): its timing is in frames at 30 fps, so the
 * block's clock is read in those frames.
 *
 * The ring's angle is half a steady spin and half a step that holds for 8
 * frames and then glides one card along in 13, so it always moves but stops
 * on each card. One step per card makes exactly one turn, and it loops.
 */
export const FPS = 30;
const BEAT = 21;
const DWELL = 8;
/** A card is lit while it is within this many degrees of the front. */
const LIGHT_WINDOW_DEG = 26;
/** The ring rises in and holds on the first card this long before turning. */
export const ENTER_FRAMES = 14;
const RISE_PX = 70;

/** The recipe's smooth curve (0.65, 0, 0.35, 1) for each glide. */
export const easeSmooth = cubicBezier(0.65, 0, 0.35, 1);

/** Frames for one full turn with `count` cards. */
export const turnFrames = (count: number): number => count * BEAT;

/** Frames into the turn at `seconds`, after the entrance hold. Wraps for long clips. */
export function spinFrame(seconds: number, count: number): number {
  const f = Math.max(0, seconds * FPS - ENTER_FRAMES);
  return f % turnFrames(count);
}

const glide = (local: number) =>
  easeSmooth(clamp01((local - DWELL) / (BEAT - DWELL)));

/**
 * How far round the ring is, 0..1 of a turn. The steady half keeps moving
 * during each hold, so the whole ring is set back by half of that drift:
 * the front card is centred in the middle of its hold, not at the start.
 */
export function turnAt(frame: number, count: number): number {
  const total = turnFrames(count);
  const k = Math.floor(frame / BEAT);
  const stepped = (k + glide(frame - k * BEAT)) / count;
  const centre = (0.5 * (DWELL / 2)) / total;
  return 0.5 * (frame / total) + 0.5 * stepped - centre;
}

/** Card `index`'s angle from the front, -180..180 degrees. */
export function azimuth(index: number, count: number, spinDeg: number): number {
  const raw = (index * 360) / count - spinDeg;
  return (((raw % 360) + 540) % 360) - 180;
}

/** 0 at the front, 1 at the very back: how much of the haze the card gets. */
export const depthOf = (azimuthDeg: number): number =>
  (1 - Math.cos((azimuthDeg * Math.PI) / 180)) / 2;

/** 0..1, how lit a card is: full at the front, gone 26 degrees away. */
export const lightOf = (azimuthDeg: number): number =>
  easeSmooth(clamp01(1 - Math.abs(azimuthDeg) / LIGHT_WINDOW_DEG));

export interface CaptionRoll {
  /** The card named now, and the one rolling in below it. */
  current: number;
  next: number;
  /** 0 while holding, rising to 1 as the next name rolls up. */
  roll: number;
}

/** The caption follows the step, not the true angle, so it holds while the card holds. */
export function captionAt(frame: number, count: number): CaptionRoll {
  const k = Math.floor(frame / BEAT);
  return {
    current: k % count,
    next: (k + 1) % count,
    roll: glide(frame - k * BEAT),
  };
}

/** The entrance: 0..1 of the rise, and the pixels still to rise. */
export function entranceAt(seconds: number): { shown: number; risePx: number } {
  const t = ramp(seconds * FPS, 0, ENTER_FRAMES, easeOutSettle);
  return { shown: t, risePx: (1 - t) * RISE_PX };
}
