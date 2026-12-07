import { cubicBezier, easeOutSettle, lerp, ramp } from "../../runtime/easing";
import { STAND_IN_APP_PAGE_SIZE } from "../../samples/stand-in-app-page";
import { type TourTimeline } from "./tour-timeline";

/** The page is laid out at this size in world pixels; the camera looks at it. */
export const PAGE = STAND_IN_APP_PAGE_SIZE;
/** The middle of the 1080 x 1920 design frame, where the camera points. */
export const SCREEN = { cx: 540, cy: 960 } as const;
/** The whole page in view with a margin, and the close-up at about 1.6 times that (the recipe goes 0.66 to 1.3), so a close-up still shows a whole section. */
export const OVERVIEW_SCALE = 0.84;
export const CLOSE_SCALE = 1.35;
/** In a close-up the stop sits this far above the middle, so its callout has room below. */
const AIM_ABOVE_PX = 110;

const snappy = cubicBezier(0.16, 1, 0.3, 1);
const smooth = cubicBezier(0.65, 0, 0.35, 1);
/** Leaves briskly, lands very softly. */
const CAMERA_EASE = cubicBezier(0.55, 0, 0.18, 1);

export interface Camera {
  /** The world point at the middle of the frame. */
  x: number;
  y: number;
  s: number;
}

const clampAxis = (value: number, half: number, size: number, s: number) =>
  size * s <= half * 2
    ? size / 2
    : Math.min(size - half / s, Math.max(half / s, value));

/** Where the camera points for a stop at page fractions `x, y`, kept so the page always fills the frame. */
export function aimAt(stop: { x: number; y: number }): Camera {
  const s = CLOSE_SCALE;
  return {
    x: clampAxis(stop.x * PAGE.width, SCREEN.cx, PAGE.width, s),
    y: clampAxis(
      stop.y * PAGE.height + AIM_ABOVE_PX / s,
      SCREEN.cy,
      PAGE.height,
      s,
    ),
    s,
  };
}

export const OVERVIEW: Camera = {
  x: PAGE.width / 2,
  y: PAGE.height / 2,
  s: OVERVIEW_SCALE,
};

/**
 * The camera at frame `f`: a short push in on the whole page, then a flight
 * to each stop (starting 2 frames after the pointer, 20 frames long, pulled
 * back 8% mid-flight), then a pull back to the whole page and a last 1% drift in.
 */
export function cameraAt(
  f: number,
  aims: readonly Camera[],
  timeline: TourTimeline,
): Camera {
  let { x, y, s } = OVERVIEW;
  s *= lerp(0.94, 1, ramp(f, 0, 22, snappy));
  let hop = 0;
  aims.forEach((to, k) => {
    const u = ramp(f, timeline.legStart(k) + 2, 20, CAMERA_EASE);
    x = lerp(x, to.x, u);
    y = lerp(y, to.y, u);
    s = lerp(s, to.s, u);
    if (k > 0 && u > 0 && u < 1) hop = 0.08 * Math.sin(Math.PI * u);
  });
  const back = ramp(f, timeline.backAt, 24, smooth);
  x = lerp(x, OVERVIEW.x, back);
  y = lerp(y, OVERVIEW.y, back);
  s = lerp(s, OVERVIEW.s, back);
  s *= (1 - hop) * (1 + 0.01 * ramp(f, timeline.backAt + 24, 18, smooth));
  return { x, y, s };
}

/** A world point on the design frame under camera `cam`. */
export const toScreen = (
  point: { x: number; y: number },
  cam: Camera,
): { x: number; y: number } => ({
  x: SCREEN.cx + (point.x - cam.x) * cam.s,
  y: SCREEN.cy + (point.y - cam.y) * cam.s,
});

/** How far the page moved on screen over one frame around `f`, for the motion blur. */
export function cameraVelocity(
  f: number,
  aims: readonly Camera[],
  timeline: TourTimeline,
): { vx: number; vy: number } {
  const origin = { x: 0, y: 0 };
  const a = toScreen(origin, cameraAt(f + 0.5, aims, timeline));
  const b = toScreen(origin, cameraAt(f - 0.5, aims, timeline));
  return { vx: a.x - b.x, vy: a.y - b.y };
}

/** The page fades in over its first 14 frames. */
export const introAt = (f: number) => ramp(f, 0, 14, easeOutSettle);
