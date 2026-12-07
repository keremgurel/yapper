import {
  clamp01,
  cubicBezier,
  lerp,
  ramp,
  stagger,
} from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/**
 * The dial's motion as plain numbers, in frames at 30 fps. The angles,
 * spring, windows and the 0.35 pointer ratio are the recipe's own; only the
 * radius is scaled to fit a 1080 wide frame.
 */
export const FPS = 30;
export const SWIFT = cubicBezier(0.4, 0, 0.2, 1);

/** Degrees between two numbers on the dial. */
export const SPACING_DEG = 24;
/** The dial's radius at the numbers. The recipe's 700 scaled to a 1080 frame. */
export const RADIUS = 520;
const SCALE = RADIUS / 700;
export const RADII = {
  tickMajor: 584 * SCALE,
  tickMinor: 600 * SCALE,
  tickOuter: 620 * SCALE,
  pointerInner: 490 * SCALE,
  pointerOuter: 566 * SCALE,
  hairline: 800 * SCALE,
} as const;
/** The dial's centre is this far left on the frame; it sits below the arc top by RADIUS. */
export const CENTER_X = 540;

const SWEEP = { damping: 12, stiffness: 60 };

/** The dial's turn: a 3 degree wind-up over 5 frames, then one spring from 99 degrees to 0. */
export function dialAngle(frame: number): number {
  if (frame <= 5) return 96 + 3 * ramp(frame, 0, 5, SWIFT);
  return 99 * (1 - springAt((frame - 5) / FPS, SWEEP));
}

/** The pointer turns at 0.35 of the dial's speed, so dial and pointer read as two layers. */
export const pointerAngle = (frame: number) => dialAngle(frame) * 0.35;

/** 0..1, the other numbers, ticks and pointer going out of focus (frames 28 to 44). */
export const scatter = (frame: number) => ramp(frame, 28, 16, SWIFT);
/** 0..1, the landing number travelling into the line (frames 32 to 52). */
export const landing = (frame: number) => ramp(frame, 32, 20, SWIFT);

/** Fully seen within 48 degrees of the top, gone past 70, so numbers turn into view. */
export const arcOpacity = (angleDeg: number) =>
  clamp01((70 - Math.abs(angleDeg)) / 22);

export const polar = (angleDeg: number, r: number, cy: number) => {
  const a = (angleDeg * Math.PI) / 180;
  return { x: CENTER_X + Math.sin(a) * r, y: cy - Math.cos(a) * r };
};

export interface DialGeometry {
  /** The dial's top, where the numbers cross, on the full frame. */
  arcTop: number;
  digitSize: number;
  /** Where the line's first character starts: its left edge and its middle. */
  slotLeft: number;
  slotY: number;
  titleSize: number;
}

export interface DigitPose {
  /** Left edge blend: 0 centres the number on x, 1 starts it at x. */
  anchor: number;
  x: number;
  y: number;
  rotateDeg: number;
  opacity: number;
  size: number;
  blurPx: number;
}

/** Number `index` of the dial at `frame`. The landing number leaves the dial for the line. */
export function digitPose(
  frame: number,
  index: number,
  heroIndex: number,
  g: DialGeometry,
): DigitPose {
  const angle = (index - heroIndex) * SPACING_DEG + dialAngle(frame);
  const at = polar(angle, RADIUS, g.arcTop + RADIUS);
  if (index !== heroIndex) {
    return {
      anchor: 0,
      x: at.x,
      y: at.y,
      rotateDeg: angle,
      opacity: arcOpacity(angle) * (1 - scatter(frame)),
      size: g.digitSize,
      blurPx: scatter(frame) * 6,
    };
  }
  const h = landing(frame);
  return {
    anchor: h,
    x: lerp(at.x, g.slotLeft, h),
    y: lerp(at.y, g.slotY, h),
    rotateDeg: angle * (1 - h),
    opacity: Math.max(arcOpacity(angle), h),
    size: lerp(g.digitSize, g.titleSize, h),
    blurPx: 0,
  };
}

/** The number's speed in pixels per frame, for its motion blur. */
export function digitVelocity(
  frame: number,
  index: number,
  heroIndex: number,
  g: DialGeometry,
) {
  const a = digitPose(frame - 0.5, index, heroIndex, g);
  const b = digitPose(frame + 0.5, index, heroIndex, g);
  return { vx: b.x - a.x, vy: b.y - a.y };
}

/** Each word's fade-in window: 4 frames apart from frame 42, 14 frames long, the last 16. */
export function wordWindows(
  count: number,
): { start: number; length: number }[] {
  const span = Math.min(16, 4 * Math.max(0, count - 1));
  return Array.from({ length: count }, (_, i) => ({
    start: 42 + stagger(i, count, span),
    length: i === count - 1 ? 16 : 14,
  }));
}

/** 0..1, the last word turning to the accent, 14 frames after it starts. */
export function accentTint(frame: number, count: number): number {
  const windows = wordWindows(count);
  const last = windows[windows.length - 1];
  return last ? ramp(frame, last.start + 14, 12, SWIFT) : 0;
}
