import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  easeOvershoot,
  lerp,
} from "../../runtime/easing";

/**
 * The converge-and-merge technique (video-shotcraft, Apache-2.0) as plain
 * numbers. The recipe times everything as a share `t` of one 168 frame shot
 * at 30 fps, so the clock is turned into that share and every window below
 * is the recipe's own. Past the end the last pose holds.
 */
const FPS = 30;
const LAST_FRAME = 167;
export const SHOT_S = LAST_FRAME / FPS;

const outQuad = (x: number) => x * (2 - x);
const outCubic = (x: number) => 1 - (1 - x) ** 3;
const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
const outBack = (x: number) =>
  1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2;
const smooth = cubicBezier(0.65, 0, 0.35, 1);

/** Progress through the window t0..t1 of the shot, eased and held at the ends. */
const seg = (t: number, t0: number, t1: number, ease = (x: number) => x) =>
  ease(clamp01((t - t0) / (t1 - t0)));

export const shotShare = (seconds: number): number =>
  Math.min(1, Math.max(0, (seconds * FPS) / LAST_FRAME));

export interface FunnelFrame {
  /** 0..1, the sources sliding down their curves into the merge point. */
  conv: number;
  /** 0..1, the curves pulled back from their start. */
  erase: number;
  /** 0..1, everything moving up so the result ends centred. */
  pan: number;
  /** Fade in and scale of the merge point. */
  badgeIn: number;
  badgeScale: number;
  /** 0..1, the one ring sent out when the last source is swallowed. */
  ripple: number;
  /** 0..1, the merge point opening into the result card. */
  resolve: number;
  /** 0..1, the result text arriving on the card. */
  resultIn: number;
  /** The label: fade-up, and how far the word-by-word inking has got. */
  labelShow: number;
  labelInk: number;
}

export function funnelFrame(seconds: number): FunnelFrame {
  const t = shotShare(seconds);
  const badgeIn = seg(t, 0.16, 0.26, outCubic);
  return {
    conv: seg(t, 0.34, 0.74, inOutCubic),
    erase: seg(t, 0.78, 0.9, outQuad),
    pan: seg(t, 0.76, 0.93, smooth),
    badgeIn,
    badgeScale:
      lerp(0.7, 1, badgeIn) *
      (1 +
        seg(t, 0.7, 0.78, outBack) * 0.12 -
        seg(t, 0.78, 0.86, outQuad) * 0.12),
    ripple: seg(t, 0.72, 0.86, easeOutSettle),
    resolve: seg(t, 0.78, 0.9, easeOutSettle),
    resultIn: seg(t, 0.82, 0.9, easeOutSettle),
    labelShow: seg(t, 0.84, 0.9, easeOutSettle),
    labelInk: seg(t, 0.84, 0.95),
  };
}

/** How far curve `i` has drawn on, and how visible it still is while erasing. */
export function curveDraw(seconds: number, i: number, erase: number) {
  const t = shotShare(seconds);
  const start = 0.04 + i * 0.045;
  const draw = seg(t, start, start + 0.17, outQuad);
  return { draw, opacity: draw * (1 - clamp01((erase - 0.85) / 0.15)) };
}

export interface ChipPose {
  /** Share of the path the chip sits at. */
  frac: number;
  /** Size against the resting chip: slow to a third, then fast to nothing. */
  size: number;
  /** The pop-in on arrival, with a small overshoot. */
  pop: number;
  opacity: number;
  /** 0..1, the pill narrowing to a dot as it travels, so wide chips never pile up. */
  narrow: number;
}

/** Where source `i` is: resting on its curve, then swallowed along it. */
export function chipPose(
  seconds: number,
  i: number,
  f0: number,
  conv: number,
): ChipPose {
  const t = shotShare(seconds);
  const at = 0.02 + i * 0.04;
  const size =
    conv < 0.75
      ? lerp(1, 15 / 44, conv / 0.75)
      : lerp(15 / 44, 0, (conv - 0.75) / 0.25);
  const appear = seg(t, at, at + 0.06, easeOutSettle);
  return {
    frac: f0 + (1 - f0) * conv,
    size,
    pop: seg(t, at, at + 0.1, easeOvershoot),
    opacity: appear * (conv > 0.92 ? clamp01((1 - conv) / 0.08) : 1),
    narrow: smooth(clamp01(conv / 0.6)),
  };
}

/** Packet on curve `i`: two whole laps, each curve out of phase, brightest mid-path. */
export function packetPhase(seconds: number, i: number) {
  const t = shotShare(seconds);
  const cycle = (seg(t, 0.1, 0.74) * 2) % 1;
  const phase = (cycle + i * 0.13) % 1;
  const on = seg(t, 0.1, 0.16) * (1 - seg(t, 0.7, 0.76));
  return { phase, opacity: on * (1 - Math.abs(phase - 0.5) * 0.6) };
}
