import { cubicBezier, easeOutSettle, lerp, ramp } from "../../runtime/easing";
import { POSE_KEYS, type Pose } from "./space-math";
import type { TourTimeline } from "./timeline";

/** The recipe's curves: a steady take-off and a very soft landing. */
export const FLY_EASE = cubicBezier(0.62, 0, 0.16, 1);
export const EASE_SNAPPY = cubicBezier(0.16, 1, 0.3, 1);
export const EASE_SMOOTH = cubicBezier(0.65, 0, 0.35, 1);

/** How much further back the camera pulls mid-flight, so other cards show. */
const HOP = 0.3;
/** The slow push while a card holds, undone on the same curve at take-off. */
const CREEP = 0.015;
/** How far the camera leans back on a low pass across a card. */
export const SKIM_TILT_DEG = 58;

export interface CameraState {
  cam: Pose;
  /** Flights done so far, fractional mid-flight. Card `i` is in focus at `i`. */
  flown: number;
  /** Degrees the view leans back for the low pass, 0 when face on. */
  tiltDeg: number;
}

/**
 * The camera at frame `f` (fractional frames allowed, for motion blur).
 * `stops` holds each card's pose and then the overview. Each flight blends
 * every value of the pose at once, then the hop, the hold creep and the
 * optional low pass are laid on top.
 */
export function cameraAt(
  f: number,
  stops: readonly Pose[],
  timeline: TourTimeline,
  skim: boolean,
): CameraState {
  const cam: Pose = { ...stops[0] };
  // The opening pushes in from 1.06 times the distance rather than starting still.
  cam.s = lerp(1.06, 1, ramp(f, 0, 30, EASE_SNAPPY));
  let flown = 0;
  let hop = 0;
  const last = timeline.flights.length - 1;
  timeline.flights.forEach(([a, b], i) => {
    const u = ramp(f, a, b - a, FLY_EASE);
    flown += u;
    for (const key of POSE_KEYS)
      cam[key] = lerp(cam[key], stops[i + 1][key], u);
    if (i < last && u > 0 && u < 1) hop = HOP * Math.sin(Math.PI * u);
  });
  cam.s *= 1 + hop;

  let creep = 0;
  for (let i = 0; i < timeline.flights.length; i += 1) {
    const arrive = timeline.arrive[i];
    const takeOff = timeline.flights[i][0];
    creep +=
      ramp(f, arrive + 4, timeline.holdEnd[i] - arrive, EASE_SMOOTH) *
      (1 - ramp(f, takeOff, 14, EASE_SMOOTH));
  }
  cam.s *= 1 - CREEP * creep;
  const overviewAt = timeline.arrive[timeline.arrive.length - 1];
  cam.s *=
    1 -
    CREEP *
      ramp(f, overviewAt + 6, timeline.total - overviewAt - 6, EASE_SMOOTH);

  return { cam, flown, tiltDeg: skim ? skimTilt(f, timeline) : 0 };
}

/**
 * The low pass: on the way into each card the camera drops down to skim
 * its face, then rises to look at it straight. The overview has none.
 */
export function skimTilt(f: number, timeline: TourTimeline): number {
  const cards = timeline.flights.length;
  let tilt = 0;
  for (let i = 0; i < cards; i += 1) {
    const arrive = timeline.arrive[i];
    const dip =
      i === 0
        ? 1
        : ramp(
            f,
            timeline.flights[i - 1][0] + 6,
            (arrive - timeline.flights[i - 1][0]) * 0.55,
            EASE_SMOOTH,
          );
    const rise = 1 - ramp(f, i === 0 ? 2 : arrive - 10, 32, easeOutSettle);
    tilt = Math.max(tilt, dip * rise);
  }
  return SKIM_TILT_DEG * tilt;
}

/** A card's sharpness from how far the camera is from it: 1 there, 0 a stop away. */
export const focusOf = (flown: number, index: number): number =>
  1 - Math.min(1, Math.abs(flown - index));
