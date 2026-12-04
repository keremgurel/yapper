import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";

/**
 * The line-carry-transition recipe of video-shotcraft (Apache-2.0) as plain
 * numbers. Its timing is in frames at 30 fps, so the clock is read in those
 * frames. The geometry is re-laid for a 1080 wide view: the world is two
 * views wide, the progress card on the left one, the frame on the right one.
 *
 * x is in world pixels; y is measured from the line (the frame's bottom
 * edge), so the creator's height option moves everything together.
 */
export const FPS = 30;

export const EASE = {
  smooth: cubicBezier(0.65, 0, 0.35, 1),
  swift: cubicBezier(0.4, 0, 0.2, 1),
  snappy: cubicBezier(0.16, 1, 0.3, 1),
  out: easeOutSettle,
} as const;

export const VIEW_W = 1080;
/** The camera moves one whole view, as the recipe moves one whole 1920 view. */
export const PAN_PX = VIEW_W;

export const CARD = { x: 90, width: 610, height: 300, below: 40 } as const;
/** The progress bar: its fill is the start of the line. */
export const BAR = { x0: 134, length: 522 } as const;
/** While the camera pans, the pen head is pinned here on screen (the recipe's 77%, a little further right). */
export const TIP_X = 860;
/** The frame drawn by the line, in the second view. */
export const FRAME = { x0: VIEW_W + 450, width: 540, height: 340 } as const;
export const TITLE = { x: VIEW_W + 90, width: 320 } as const;

export const FRAMES = {
  barStart: 4,
  barFrames: 36,
  /** The full bar holds 6 frames while the check pops. */
  outStart: 46,
  outFrames: 10,
  panStart: 56,
  panEnd: 112,
  closeFrames: 24,
  closed: 136,
  penFade: 6,
  fillStart: 134,
  fillFrames: 10,
  titleStart: 100,
  titleStep: 6,
  titleFrames: 20,
  total: 190,
} as const;

const FX1 = FRAME.x0 + FRAME.width;
/** The one path: along the line to the frame's corner, up, across, down and back. */
const SEGMENTS: Array<[number, number, number, number]> = [
  [BAR.x0, 0, FRAME.x0, 0],
  [FRAME.x0, 0, FRAME.x0, -FRAME.height],
  [FRAME.x0, -FRAME.height, FX1, -FRAME.height],
  [FX1, -FRAME.height, FX1, 0],
  [FX1, 0, FRAME.x0, 0],
];
const LENGTHS = SEGMENTS.map(([a, b, c, d]) => Math.hypot(c - a, d - b));
export const TOTAL = LENGTHS.reduce((sum, length) => sum + length, 0);
/** During the pan the drawn length is this plus the camera, so the pen keeps pace. */
export const LEAD = TIP_X - BAR.x0;

/** SVG path data with the line at `lineY`. */
export const carryPath = (lineY: number): string =>
  `M ${BAR.x0} ${lineY} H ${FRAME.x0} V ${lineY - FRAME.height} H ${FX1} V ${lineY} H ${FRAME.x0}`;

/** How far the camera has moved left, in pixels, at frame `f`. */
export const cameraAt = (f: number): number =>
  PAN_PX *
  ramp(f, FRAMES.panStart, FRAMES.panEnd - FRAMES.panStart, EASE.smooth);

/** Camera speed in pixels per frame, a central difference as the recipe's `velocity`. */
export const cameraSpeed = (f: number): number =>
  cameraAt(f + 0.5) - cameraAt(f - 0.5);

/** How much of the path is drawn at frame `f`. Each hand-over starts and ends at zero speed. */
export function drawnAt(f: number): number {
  if (f < FRAMES.outStart) {
    return BAR.length * ramp(f, FRAMES.barStart, FRAMES.barFrames, EASE.out);
  }
  if (f < FRAMES.panStart) {
    return lerp(
      BAR.length,
      LEAD,
      ramp(f, FRAMES.outStart, FRAMES.outFrames, EASE.swift),
    );
  }
  if (f < FRAMES.panEnd) return LEAD + cameraAt(f);
  return lerp(
    LEAD + PAN_PX,
    TOTAL,
    ramp(f, FRAMES.panEnd, FRAMES.closeFrames, EASE.smooth),
  );
}

/** The bar's progress, 0 to 100. */
export const percentAt = (f: number): number =>
  (Math.min(drawnAt(f), BAR.length) / BAR.length) * 100;

/** Where the pen head is after `drawn` pixels of path, as world x and y from the line. */
export function penAt(drawn: number): [number, number] {
  let rest = Math.max(0, Math.min(drawn, TOTAL));
  for (let i = 0; i < SEGMENTS.length; i += 1) {
    const [a, b, c, d] = SEGMENTS[i];
    if (rest <= LENGTHS[i]) {
      const t = rest / LENGTHS[i];
      return [a + (c - a) * t, b + (d - b) * t];
    }
    rest -= LENGTHS[i];
  }
  return [FRAME.x0, 0];
}

/** The pen head's opacity: gone 6 frames after the frame closes, so the end holds truly still. */
export const penOpacity = (f: number): number =>
  1 - clamp01((f - FRAMES.closed) / FRAMES.penFade);

/** Title word `k` rising, 0 to 1. The title is outside the frame, so it may arrive before the camera. */
export const titleIn = (f: number, k: number): number =>
  ramp(
    f,
    FRAMES.titleStart + k * FRAMES.titleStep,
    FRAMES.titleFrames,
    EASE.snappy,
  );
