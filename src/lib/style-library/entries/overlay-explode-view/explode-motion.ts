import { cubicBezier, easeOutSettle, lerp, ramp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/**
 * The exploded-view technique as plain numbers, in frames at 30 fps. The
 * camera tilts the phone flat like a part on a bench, the layers spring up
 * along the screen's normal one after another, the camera orbits while they
 * hang apart, then they drop back in reverse and the whole phone thuds once.
 */
export const FPS = 30;
export const SCENE_FRAMES = 170;
const EXPLODE = 24;
const STAGGER = 5;
const ASSEMBLE = 108;
const BACK = 3;
const BACK_DUR = 14;
const RISE = { damping: 15, stiffness: 120 };

export const easeSmooth = cubicBezier(0.65, 0, 0.35, 1);
export const easeExit = cubicBezier(0.7, 0, 0.84, 0);
export const easeSwift = cubicBezier(0.4, 0, 0.2, 1);
export const easeSnappy = cubicBezier(0.16, 1, 0.3, 1);

export interface Camera {
  /** Tilt back from the viewer, degrees. */
  rx: number;
  /** Turn on the table, degrees. */
  rz: number;
  s: number;
  cx: number;
  cy: number;
}

/** Scale while assembled, and while apart (the camera backs off to fit the tall stack). */
const SCALE_NEAR = 0.8;
const SCALE_FAR = 0.67;
/** While apart the phone slides left to leave the right side for the labels. */
const SHIFT_LEFT = 200;

export function cameraAt(f: number): Camera {
  const orbit = ramp(f, 30, 74, easeSmooth);
  const push = ramp(f, 0, SCENE_FRAMES, easeSmooth);
  const outro = ramp(f, 132, 30, easeSmooth);
  const tall = ramp(f, 22, 40, easeSmooth) * (1 - ramp(f, 106, 30, easeSmooth));
  return {
    rx: lerp(54, 50, orbit),
    rz: lerp(-34, -32, ramp(f, 0, 30, easeOutSettle)) + 10 * orbit,
    s: lerp(SCALE_NEAR, SCALE_FAR, tall) * lerp(1, 1.04, push),
    cx: lerp(0, -SHIFT_LEFT, tall),
    cy: lerp(100, 240, tall) + 90 * outro,
  };
}

/** The frame the last layer lands back on the screen. */
export const closeFrame = (count: number): number =>
  ASSEMBLE + (count - 1) * BACK + BACK_DUR;

/**
 * How far apart layer `rank` of `count` rising layers is, 0 on the screen
 * and 1 fully up, with one visible overshoot. `rank` counts from the bottom.
 */
export function layerLift(f: number, rank: number, count: number): number {
  const start = EXPLODE + rank * STAGGER;
  const up = f < start ? 0 : springAt((f - start) / FPS, RISE);
  const down = ramp(
    f,
    ASSEMBLE + (count - 1 - rank) * BACK,
    BACK_DUR,
    easeExit,
  );
  return up * (1 - down);
}

export interface StackBeats {
  /** The wind-up: the phone pressed a few pixels down the frame before the burst. Negative. */
  crouch: number;
  /** The landing: the whole phone sinks and rebounds once. */
  thud: number;
  /** 0..1, how far the stack is open, for the slots and the table shadow. */
  spread: number;
  /** 0..1, one sweep of light across the screen after the landing. */
  sheen: number;
}

export function stackBeats(f: number, count: number): StackBeats {
  const close = closeFrame(count);
  const since = f - close;
  return {
    crouch:
      -6 *
      (ramp(f, 18, 6, easeOutSettle) *
        (1 - ramp(f, EXPLODE, 6, easeOutSettle))),
    thud: since >= 0 ? 8 * Math.exp(-since / 3) * Math.cos(since * 0.9) : 0,
    spread:
      ramp(f, EXPLODE, 30, easeOutSettle) *
      (1 - ramp(f, ASSEMBLE, close - ASSEMBLE, easeExit)),
    sheen: ramp(f, close + 4, 24, easeSwift),
  };
}

export const PERSPECTIVE = 2400;
/** The middle of the 1080 x 1920 design frame, where the page is centred. */
const ORIGIN = { x: 540, y: 960 };

/**
 * A point on the page (`px`, `py`, raised `pz`) on screen, through the same
 * matrix as the CSS `translate scale rotateX rotateZ` and perspective that
 * draw the phone, so a label's line meets its layer exactly.
 */
export function project(
  cam: Camera,
  page: { width: number; height: number },
  px: number,
  py: number,
  pz: number,
): { x: number; y: number } {
  const X = px - page.width / 2;
  const Y = py - page.height / 2;
  const a = (cam.rz * Math.PI) / 180;
  const b = (cam.rx * Math.PI) / 180;
  const x1 = X * Math.cos(a) - Y * Math.sin(a);
  const y1 = X * Math.sin(a) + Y * Math.cos(a);
  const y2 = y1 * Math.cos(b) - pz * Math.sin(b);
  const z2 = y1 * Math.sin(b) + pz * Math.cos(b);
  const x4 = x1 * cam.s + cam.cx;
  const y4 = y2 * cam.s + cam.cy;
  // `scale` is the 2D one, so depth is not scaled.
  const k = PERSPECTIVE / (PERSPECTIVE - z2);
  return { x: ORIGIN.x + x4 * k, y: ORIGIN.y + y4 * k };
}
