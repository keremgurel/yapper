import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  ramp,
} from "../../runtime/easing";

/**
 * The list-reveal recipe of video-shotcraft (Apache-2.0) as plain numbers, in
 * frames at 30 fps. Two motions that never meet: each row finds its place in
 * its own 24 frame window, and the whole list drifts up at an even speed for
 * the whole clip.
 */
export const FPS = 30;
const START_F = 2;
export const STAGGER_F = 10;
export const WINDOW_F = 24;
/** The recipe's whole drift: +48 px to -48 px. */
const DRIFT_PX = 96;
/** The recipe's drift speed, 96 px over 119 frames. Shorter clips drift less, never faster. */
const DRIFT_PX_PER_F = 96 / 119;
const RISE_PX = 44;
const BLUR_PX = 8;
const FROM_SCALE = 0.82;
const CHIP_FROM_SCALE = 0.72;
/** The soft back, about 1.5% past and back: the landing frame clicks in instead of stopping. */
const softBack = cubicBezier(0.3, 1.18, 0.5, 1);
/** The swift in-out of the shotcraft fixtures, for the sweep of light. */
const swift = cubicBezier(0.4, 0, 0.2, 1);
const linear = (t: number) => clamp01(t);

/** The frame row `index` starts finding its place. */
export const rowStart = (index: number): number => START_F + index * STAGGER_F;

/** The list's vertical offset at `frame` of a clip `totalFrames` long: even speed, ends above where it began. */
export function listDrift(frame: number, totalFrames: number): number {
  const total = Math.min(
    DRIFT_PX,
    DRIFT_PX_PER_F * Math.max(0, totalFrames - 1),
  );
  const t = totalFrames > 1 ? clamp01(frame / (totalFrames - 1)) : 0;
  return total / 2 - total * t;
}

export interface RowPose {
  opacity: number;
  y: number;
  scale: number;
  blurPx: number;
  /** The number chip follows 2 frames late. */
  chipScale: number;
  chipOpacity: number;
  /** The detail on the right follows 4 frames late. */
  detail: number;
  /** 0..1 through the one sweep of light on the highlighted row. */
  sheen: number;
}

/** Row `index` at `frame`. Each row only reads its own window. */
export function rowPose(frame: number, index: number): RowPose {
  const t0 = rowStart(index);
  const lin = ramp(frame, t0, WINDOW_F, linear);
  const p = softBack(lin);
  const pChip = softBack(ramp(frame, t0 + 2, WINDOW_F, linear));
  return {
    opacity: Math.min(1, lin * 2.2),
    y: (1 - p) * RISE_PX,
    scale: FROM_SCALE + (1 - FROM_SCALE) * p,
    blurPx: (1 - easeOutSettle(lin)) * BLUR_PX,
    chipScale: CHIP_FROM_SCALE + (1 - CHIP_FROM_SCALE) * pChip,
    chipOpacity: Math.min(1, Math.max(0, pChip) * 2),
    detail: ramp(frame, t0 + 4, WINDOW_F - 4, easeOutSettle),
    sheen: ramp(frame, t0 + 20, 26, swift),
  };
}

export interface ListLayout {
  rowH: number;
  gap: number;
  labelPx: number;
  /** Top of the list at the middle of its drift. */
  top: number;
  height: number;
}

/**
 * Row size for `count` rows centred on `centerY`. Up to five keep the
 * recipe's 92 px rows; six and seven shrink so the list stays under the face.
 */
export function listLayout(count: number, centerY: number): ListLayout {
  const roomy = count <= 5;
  const rowH = roomy ? 92 : 80;
  const gap = roomy ? 14 : 12;
  const height = count * rowH + Math.max(0, count - 1) * gap;
  return {
    rowH,
    gap,
    labelPx: roomy ? 46 : 40,
    top: centerY - height / 2,
    height,
  };
}
