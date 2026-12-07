import { lerp, ramp } from "../../runtime/easing";
import { smooth, slowTail, swift } from "./curves";

/**
 * Where the living background is at frame `f` (30 fps): which of the three
 * gradient kinds shows, and every parameter each one is easing through.
 * Pure numbers, so the colours can come from any palette.
 */
export interface GradientState {
  /** How much of each layer shows. They always add up to one. */
  weights: { linear: number; radial: number; conic: number };
  linear: { progress: number; angleDeg: number; glowX: number; glowY: number };
  /** Centre and radius in percent of the frame's height. */
  radial: { progress: number; cx: number; cy: number; radius: number };
  conic: { fromDeg: number };
}

/** Stage windows in frames: each starts 12 to 14 frames before the last one ends. */
export const STAGES = {
  linear: { start: 0, length: 68 },
  radial: { start: 56, length: 76 },
  conic: { start: 118, length: 82 },
  firstFade: { start: 56, length: 12 },
  secondFade: { start: 118, length: 14 },
} as const;

export function gradientAt(f: number): GradientState {
  const p1 = ramp(f, STAGES.linear.start, STAGES.linear.length, swift);
  const p2 = ramp(f, STAGES.radial.start, STAGES.radial.length, swift);
  const p3 = ramp(f, STAGES.conic.start, STAGES.conic.length, slowTail);
  const x12 = ramp(f, STAGES.firstFade.start, STAGES.firstFade.length, smooth);
  const x23 = ramp(
    f,
    STAGES.secondFade.start,
    STAGES.secondFade.length,
    smooth,
  );
  return {
    weights: { linear: 1 - x12, radial: x12 - x23, conic: x23 },
    linear: {
      progress: p1,
      angleDeg: lerp(18, 198, p1),
      glowX: lerp(18, 70, p1),
      glowY: lerp(10, 22, p1),
    },
    radial: {
      progress: p2,
      cx: lerp(24, 68, p2),
      cy: lerp(72, 38, p2),
      radius: lerp(48, 80, p2),
    },
    conic: { fromDeg: lerp(0, 250, p3) },
  };
}
