/**
 * The recipe's timing on seconds, ported from the marker-underline-title card
 * of video-shotcraft (Apache-2.0). Frames at 30 fps: each line settles over
 * 22 frames with the snappy curve, lines 4 frames apart, then a beat of 6
 * frames, then the marker draws left to right in 10 frames.
 */
import { clamp01, cubicBezier, ramp } from "../../runtime/easing";

const F = 1 / 30;
export const LINE_S = 22 * F;
export const LINE_GAP_S = 4 * F;
/** The beat between the last line settling and the pen touching down. */
export const BEAT_S = 6 * F;
export const DRAW_S = 10 * F;
/** The whole title creeps in by this much, slow at both ends. */
const PUSH = 0.015;
const PUSH_S = 74 * F;

/** EASE.snappy in the recipe's fixtures. */
export const easeSnappy = cubicBezier(0.16, 1, 0.3, 1);
/** EASE.smooth in the recipe's fixtures. */
const easeSmooth = cubicBezier(0.65, 0, 0.35, 1);

/** Entrance progress of line `index`, 0..1. */
export const lineProgress = (time: number, index: number): number =>
  ramp(time, index * LINE_GAP_S, LINE_S, easeSnappy);

/** When the pen touches down for a title of `lines` lines. */
export const drawStartS = (lines: number): number =>
  Math.max(0, lines - 1) * LINE_GAP_S + LINE_S + BEAT_S;

/**
 * How much of the stroke is showing, 0..1: fast off the mark and a little
 * slower into the end, the way a hand finishes a stroke.
 */
export function drawProgress(time: number, lines: number): number {
  const t = clamp01((time - drawStartS(lines)) / DRAW_S);
  return 1 - (1 - t) ** 2.2;
}

/** The slow push on the title, 1 to 1.015. */
export const pushScale = (time: number): number =>
  1 + PUSH * ramp(time, 0, PUSH_S, easeSmooth);
