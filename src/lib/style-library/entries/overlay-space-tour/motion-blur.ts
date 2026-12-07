import { cameraAt } from "./camera";
import type { Pose } from "./space-math";
import type { TourTimeline } from "./timeline";

/** The recipe's shutter: half a frame. */
export const SHUTTER_FRAMES = 0.5;
/** The recipe takes up to 8 samples; a live web view gets 4. */
const MAX_SAMPLES = 4;

/**
 * How many copies of the world to average at frame `f`: one when the
 * camera is still, more the further it moved in the last half frame.
 */
export function blurSamples(
  f: number,
  stops: readonly Pose[],
  timeline: TourTimeline,
  skim: boolean,
): number {
  const flying = timeline.flights.some(([a, b]) => f > a && f < b);
  if (!flying) return 1;
  const a = cameraAt(f, stops, timeline, skim);
  const b = cameraAt(f - SHUTTER_FRAMES, stops, timeline, skim);
  const ca = a.cam;
  const cb = b.cam;
  const moved =
    Math.hypot(ca.x - cb.x, ca.y - cb.y) / ca.s +
    Math.abs(ca.z - cb.z) * 0.4 +
    (Math.abs(ca.ry - cb.ry) +
      Math.abs(ca.rz - cb.rz) +
      Math.abs(ca.rx - cb.rx) +
      Math.abs(a.tiltDeg - b.tiltDeg)) *
      14 +
    Math.abs(Math.log(ca.s / cb.s)) * 1400;
  return Math.max(1, Math.min(MAX_SAMPLES, Math.ceil(moved / 5)));
}
