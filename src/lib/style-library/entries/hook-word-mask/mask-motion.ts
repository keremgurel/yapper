import { clamp01, cubicBezier, ramp } from "../../runtime/easing";

/**
 * The word's landing and the light drifting through it, as plain functions
 * of the block's clock in seconds.
 */

export const START_SCALE = 1.16;
const LAND_S = 0.95;
const FADE_S = 0.28;
const BLUR_PX = 14;
export const LINE_START_S = 0.8;
const LINE_S = 0.5;
export const LINE_RISE_PX = 20;
const LINE_BLUR_PX = 8;

/** The gradient's angle and one full repeat of it along its own direction, in px. */
export const GRADIENT_DEG = 104;
export const GRADIENT_PERIOD_PX = 1100;
/** How fast the light drifts across, in px a second, on the horizontal. */
const DRIFT_PX_S = 240;

/** A long, soft landing: the word settles rather than stops. */
const landEase = cubicBezier(0.16, 1, 0.3, 1);
const lineEase = cubicBezier(0.22, 1, 0.36, 1);

const landed = (time: number): number => ramp(time, 0, LAND_S, landEase);

export const wordScale = (time: number): number =>
  START_SCALE + (1 - START_SCALE) * landed(time);

export const wordOpacity = (time: number): number =>
  ramp(time, 0, FADE_S, clamp01);

/** Blur in screen pixels: soft as it arrives, sharp well before it stops. */
export const wordBlur = (time: number): number =>
  BLUR_PX * (1 - clamp01(landed(time) * 1.25));

/** The horizontal distance after which the angled gradient repeats exactly. */
export const repeatX = (): number =>
  GRADIENT_PERIOD_PX / Math.abs(Math.sin((GRADIENT_DEG * Math.PI) / 180));

/**
 * How far the gradient has drifted, wrapped into one repeat so the
 * background never runs out. Runs from the first frame and never stops.
 */
export const driftX = (time: number): number => {
  const span = repeatX();
  return (((time * DRIFT_PX_S) % span) + span) % span;
};

export const lineIn = (time: number): number =>
  ramp(time, LINE_START_S, LINE_S, lineEase);

export const lineBlur = (time: number): number =>
  LINE_BLUR_PX * (1 - lineIn(time));
