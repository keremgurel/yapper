/**
 * The timeline of tag to pill, with no drawing in it. Seconds on the block's
 * clock: the first tag types out, a beat, it turns into a solid chip with a
 * bounce, then the other chips deal in and the first glides over for them.
 */
import { clamp01, easeOutSettle, lerp, ramp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

const TYPE_AT_S = 0.18;
const PER_CHAR_S = 0.055;
const BEAT_S = 0.22;
const GROW_S = 0.34;
/** The first deal comes this long after the chip has formed, the next one after it. */
const DEAL_AFTER_S = 0.42;
const DEAL_GAP_S = 0.26;
const BOUNCE = { damping: 10, stiffness: 250 };
const DEAL = { damping: 14, stiffness: 190 };

export const typingEndS = (length: number): number =>
  TYPE_AT_S + length * PER_CHAR_S;

export const growAtS = (length: number): number => typingEndS(length) + BEAT_S;

/** Characters of the first tag on screen. */
export function typedCount(time: number, length: number): number {
  if (length <= 0) return 0;
  return Math.floor(
    clamp01((time - TYPE_AT_S) / (length * PER_CHAR_S)) * length + 1e-6,
  );
}

/** The caret: steady while typing, blinking in the beat, gone as the chip forms. */
export function caretOn(time: number, length: number): number {
  const grow = growAtS(length);
  if (time >= grow) return 0;
  if (time <= typingEndS(length)) return ramp(time, 0, 0.08, clamp01);
  return Math.floor((time - typingEndS(length)) / 0.13) % 2 === 0 ? 1 : 0;
}

export interface ChipForm {
  /** How far the chip has grown out of the words, 0..1. */
  grow: number;
  /** The bounce: under 1 at the start, a little over, then 1. */
  scale: number;
  /** The dot's own pop, a touch after the chip. */
  dot: number;
}

/** The first tag turning into a chip. */
export function chipForm(time: number, length: number): ChipForm {
  const at = growAtS(length);
  return {
    grow: ramp(time, at, GROW_S, easeOutSettle),
    scale: time < at ? 1 : lerp(0.86, 1, springAt(time - at, BOUNCE)),
    dot: lerp(
      0,
      1,
      springAt(time - at - 0.12, { damping: 11, stiffness: 320 }),
    ),
  };
}

/** When dealt chip `k` (1 or 2) starts. */
export const dealAtS = (length: number, k: number): number =>
  growAtS(length) + GROW_S + DEAL_AFTER_S + (k - 1) * DEAL_GAP_S;

/** How far the first chip has glided from where it was typed to its resting spot. */
export const glide = (time: number, length: number): number =>
  springAt(time - dealAtS(length, 1) + 0.04, DEAL);

export interface DealPose {
  dx: number;
  dy: number;
  rotateDeg: number;
  scale: number;
  blur: number;
  opacity: number;
}

/** A dealt chip flies in from low on the right, turned, and springs flat into its spot. */
export function dealPose(time: number, length: number, k: number): DealPose {
  const s = springAt(time - dealAtS(length, k), DEAL);
  const settle = ramp(time, dealAtS(length, k), 0.4, easeOutSettle);
  return {
    dx: lerp(320, 0, s),
    dy: lerp(170, 0, s),
    rotateDeg: lerp(16, 0, s),
    scale: lerp(0.72, 1, s),
    blur: 10 * (1 - settle),
    opacity: ramp(time, dealAtS(length, k), 0.12, clamp01),
  };
}
