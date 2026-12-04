/**
 * The recipe's timing on seconds, from the draw-svg-trace card of
 * video-shotcraft (Apache-2.0). Frames at 30 fps: crop marks grow at 0 to 12
 * (2 frames apart), the line runs one lap at 10 to 50 (in-out cubic), the
 * close flashes at 50 to 52 and falls back by 58, the marks pop out and fade
 * from 50, the content inks in from 52, and a slow 0.9% push runs 60 to 132.
 */
import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  ramp,
} from "../../runtime/easing";

const F = 1 / 30;
export const TRACE_START_S = 10 * F;
export const TRACE_S = 40 * F;
export const CLOSE_S = 50 * F;
export const DURATION_S = 132 * F;

const snappy = cubicBezier(0.16, 1, 0.3, 1);
const smooth = cubicBezier(0.65, 0, 0.35, 1);
const inOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

/** How much of the loop is drawn. */
export const traceProgress = (time: number): number =>
  ramp(time, TRACE_START_S, TRACE_S, inOutCubic);

/** The close: up in 2 frames, back down in 6 with the out curve. */
export const closeFlash = (time: number): number =>
  time < 52 * F
    ? ramp(time, CLOSE_S, 2 * F, clamp01)
    : 1 - ramp(time, 52 * F, 6 * F, easeOutSettle);

/** The pen tip shows only while it is moving, as in the recipe. */
export function penOpacity(progress: number): number {
  if (progress <= 0 || progress >= 0.995) return 0;
  if (progress < 0.02) return progress / 0.02;
  if (progress > 0.97) return 1 - (progress - 0.97) / 0.025;
  return 1;
}

/** Corner `k` of the crop marks growing in. */
export const markIn = (time: number, k: number): number =>
  ramp(time, 2 * k * F, 12 * F, snappy);

/** The crop marks jumping outward at the close. */
export const marksPop = (time: number): number =>
  ramp(time, CLOSE_S, 10 * F, easeOutSettle);

export const marksOpacity = (time: number): number =>
  1 - ramp(time, 52 * F, 12 * F, easeOutSettle);

/** The label inks in like the recipe's first content block: from frame 52 over 12. */
export const labelIn = (time: number): number =>
  ramp(time, 52 * F, 12 * F, easeOutSettle);

/** The hold's slow push in, 1 to 1.009. */
export const holdPush = (time: number): number =>
  1 + 0.009 * ramp(time, 60 * F, 72 * F, smooth);
