import { clamp01, cubicBezier, ramp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/**
 * The lockup building itself, as plain functions of the block's clock in
 * seconds: the plate, the heavy word landing, the light word typing on with
 * a caret, the lockup gliding to centre as it grows, then the tagline.
 */

const PLATE_S = 0.4;
const LAND_SPRING = { damping: 15, stiffness: 190 };
const LAND_FROM = 1.22;
const LAND_FADE_S = 0.18;
const LAND_BLUR_PX = 12;
export const TYPE_START_S = 0.55;
export const LETTER_S = 0.07;
const LETTER_FADE_S = 0.05;
const CARET_IN_S = 0.42;
const CARET_HOLD_S = 0.55;
const BLINK_S = 0.5;
const TAG_DELAY_S = 0.15;
const TAG_S = 0.5;
export const TAG_RISE_PX = 16;

const plateEase = cubicBezier(0.22, 1, 0.36, 1);
const glideEase = cubicBezier(0.45, 0, 0.25, 1);
const tagEase = cubicBezier(0.22, 1, 0.36, 1);

export const plateIn = (time: number): number =>
  ramp(time, 0, PLATE_S, plateEase);

/** The heavy word: down from a little big on a spring, out of soft focus. */
export function firstLand(time: number) {
  const s = springAt(time, LAND_SPRING);
  return {
    scale: LAND_FROM + (1 - LAND_FROM) * s,
    opacity: ramp(time, 0, LAND_FADE_S, clamp01),
    blur: LAND_BLUR_PX * (1 - clamp01(s * 1.3)),
  };
}

/** When the typing of `count` letters is done. */
export const typedAt = (count: number): number =>
  TYPE_START_S + count * LETTER_S;

/** Letter `index` of the light word: 0 until typed, then up over two frames. */
export const letterIn = (time: number, index: number): number =>
  ramp(time, TYPE_START_S + index * LETTER_S, LETTER_FADE_S, clamp01);

/** How many letters show, for where the caret sits. */
export const typedCount = (time: number, count: number): number =>
  Math.max(
    0,
    Math.min(count, Math.floor((time - TYPE_START_S) / LETTER_S) + 1),
  );

/** 1 while the first word sits centred alone, 0 once the lockup is whole. */
export const glide = (time: number, count: number): number =>
  count === 0
    ? 0
    : 1 - ramp(time, TYPE_START_S, count * LETTER_S + 0.12, glideEase);

/** The caret: solid while typing, a couple of blinks after, then gone. */
export function caretOpacity(time: number, count: number): number {
  if (count === 0) return 0;
  const done = typedAt(count);
  if (time < CARET_IN_S) return 0;
  if (time < done) return 1;
  const after = time - done;
  if (after > CARET_HOLD_S + BLINK_S) return 0;
  return Math.floor(after / (BLINK_S / 2)) % 2 === 0 ? 1 : 0;
}

/** The tagline rising in once the name is typed. */
export const tagIn = (time: number, count: number): number =>
  ramp(time, typedAt(count) + TAG_DELAY_S, TAG_S, tagEase);
