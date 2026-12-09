import { clamp01, cubicBezier, ramp } from "../../runtime/easing";

/**
 * The outline draw and the liquid fill, as plain functions of the block's
 * clock in seconds.
 */

/** Each letter's outline starts this long after the one before it. */
const DRAW_STAGGER_S = 0.045;
const DRAW_S = 0.62;
export const FILL_START_S = 0.82;
export const FILL_S = 1.0;
/** Two waves on the liquid's surface, the back one a little higher and out of step. */
const WAVE_HZ = 0.85;
export const REST_START_S = 0.55;
const REST_S = 0.5;

const drawEase = cubicBezier(0.55, 0, 0.3, 1);
/** Slow start, steady rise, slows as it reaches the top like a glass nearly full. */
const fillEase = cubicBezier(0.4, 0, 0.3, 1);
const riseEase = cubicBezier(0.22, 1, 0.36, 1);

/** How much of letter `index`'s outline is drawn, 0 to 1. */
export const letterDrawn = (time: number, index: number): number =>
  ramp(time, index * DRAW_STAGGER_S, DRAW_S, drawEase);

/** The outline fades in over its first few frames so the dash ends do not pop. */
export const outlineOpacity = (time: number): number =>
  ramp(time, 0, 0.12, clamp01);

/** How full the word is, 0 empty to 1 full. */
export const fillLevel = (time: number): number =>
  ramp(time, FILL_START_S, FILL_S, fillEase);

/**
 * Wave height as a share of the type size: calm at the start, sloshing
 * through the middle of the rise, flat once the word is full.
 */
export const waveAmplitude = (time: number): number => {
  const level = fillLevel(time);
  return 0.05 * Math.sin(Math.PI * Math.min(1, level * 1.15)) ** 0.6;
};

/** Phase of the front wave, in radians. The back wave runs against it. */
export const wavePhase = (time: number): number => time * WAVE_HZ * 2 * Math.PI;

/** The bright line on the liquid's surface, gone once the word is full. */
export const highlightOpacity = (time: number): number => {
  const level = fillLevel(time);
  return level <= 0
    ? 0
    : Math.min(1, level * 6) * (1 - ramp(level, 0.85, 0.15, clamp01));
};

/** The rest of the line rising in while the outline draws. */
export const restIn = (time: number, line: number): number =>
  ramp(time, REST_START_S + line * 0.08, REST_S, riseEase);

/** A wave path across the frame at height `y`, closed down to `bottom`, for the liquid. */
export function wavePath(
  y: number,
  amplitude: number,
  phase: number,
  wavelength: number,
  bottom: number,
  closed: boolean,
): string {
  const step = 12;
  const points: string[] = [];
  for (let x = -20; x <= 1100; x += step) {
    const wy = y + amplitude * Math.sin((2 * Math.PI * x) / wavelength + phase);
    points.push(`${x},${wy.toFixed(2)}`);
  }
  const line = `M${points.join(" L")}`;
  return closed ? `${line} L1100,${bottom} L-20,${bottom} Z` : line;
}
