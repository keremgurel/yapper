/**
 * The timing of the pill slot, in frames at 30 fps, with no drawing in it.
 * Ported from the pill-slot-cycle card of video-shotcraft (Apache-2.0):
 * 12 frames for the sentence to arrive, 21 a beat, the swap done in the
 * first 8, 14 for the last word to land and at least 45 held.
 */
import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";

export const FPS = 30;
export const INTRO_F = 12;
export const BEAT_F = 21;
/** Below 16 frames a short phrase cannot be read. */
export const MIN_BEAT_F = 16;
export const SWAP_F = 8;
export const FINALE_F = 14;
export const LAST_OUT_F = 7;
/** The last word waits this long so it does not cross the leaving pill over video. */
export const LAND_DELAY_F = 5;
export const HOLD_F = 45;
export const EXIT_F = 6;

const snappy = cubicBezier(0.16, 1, 0.3, 1);
const exit = cubicBezier(0.7, 0, 0.84, 0);

/** Remotion's Easing.out(Easing.back(s)): overshoots and settles. */
export const backOut =
  (s: number) =>
  (t: number): number => {
    const u = 1 - clamp01(t);
    return 1 - u * u * ((s + 1) * u - s);
  };
const landEase = backOut(1.4);

/** A beat of 21 frames, shortened to as little as 16 when the clip is too short to hold the end. */
export function beatFrames(pillCount: number, durationS: number): number {
  if (pillCount <= 0) return BEAT_F;
  const room =
    durationS * FPS - INTRO_F - LAND_DELAY_F - FINALE_F - HOLD_F - EXIT_F;
  return Math.min(BEAT_F, Math.max(MIN_BEAT_F, room / pillCount));
}

export type SlotState =
  | { kind: "cycle"; index: number; beatF: number }
  | { kind: "finale"; sinceF: number };

/** Which pill is in the slot at `frame`, and how far into its beat, or how far into the landing. */
export function slotState(
  frame: number,
  pillCount: number,
  beatF: number,
): SlotState | null {
  const rel = frame - INTRO_F;
  if (rel < 0) return null;
  const end = pillCount * beatF;
  if (rel >= end) return { kind: "finale", sinceF: rel - end };
  const index = Math.min(Math.floor(rel / beatF), pillCount - 1);
  return { kind: "cycle", index, beatF: rel - index * beatF };
}

export interface Pose {
  y: number;
  rotateX: number;
  scale: number;
  opacity: number;
  /** Vertical motion blur in px, from the real speed; 0 at rest. */
  blur: number;
  /** 0 seated in the slot, 1 in flight; drives the shadow. */
  lift: number;
}

const speed = (f: (at: number) => number, at: number) =>
  Math.abs(f(at + 0.5) - f(at - 0.5));

const inY = (bf: number) => lerp(120, 0, ramp(bf, 0, SWAP_F, snappy));
const outY = (bf: number) => lerp(0, -130, ramp(bf, 0, SWAP_F - 1, exit));

/** The new pill rolls in from 120 px below, tipped back 38 degrees, slowing into the slot. */
export function inPose(bf: number, first: boolean): Pose {
  const t = ramp(bf, 0, SWAP_F, snappy);
  return {
    y: inY(bf),
    rotateX: -38 * (1 - t),
    scale: lerp(0.94, 1, t),
    opacity: first ? t : Math.min(1, t * 1.6),
    blur: Math.min(14, speed(inY, bf) * 0.55),
    lift: 1 - t,
  };
}

/** The old pill speeds up and away, 130 px up and tipped forward 34 degrees. */
export function outPose(bf: number): Pose {
  const t = ramp(bf, 0, SWAP_F - 1, exit);
  return {
    y: outY(bf),
    rotateX: 34 * t,
    scale: lerp(1, 0.94, t),
    opacity: 1 - t,
    blur: Math.min(12, speed(outY, bf) * 0.45),
    lift: t,
  };
}

/** The last pill leaves in 7 frames as the sentence lands. */
export function lastOutPose(sinceF: number): Pose {
  const t = ramp(sinceF, 0, LAST_OUT_F, exit);
  return {
    y: -130 * t,
    rotateX: 34 * t,
    scale: lerp(1, 0.94, t),
    opacity: 1 - t,
    blur: Math.min(12, t * 12),
    lift: t,
  };
}

const landY = (since: number) => (1 - landEase(clamp01(since / FINALE_F))) * 90;

/** After a 5 frame wait, the final word rises 90 px with the only overshoot of the piece. */
export function landPose(sinceF: number): Pose {
  const at = sinceF - LAND_DELAY_F;
  const t = landEase(clamp01(at / FINALE_F));
  return {
    y: landY(at),
    rotateX: 0,
    scale: 1,
    opacity: Math.min(1, t * 1.4),
    blur: Math.min(10, speed(landY, at) * 0.5),
    lift: 0,
  };
}

/** The sentence start: rises 50 px out of a 6 px blur over the first 12 frames. */
export function stemArrival(frame: number) {
  const t = ramp(frame, 0, INTRO_F, easeOutSettle);
  return { t, y: (1 - t) * 50, blur: t < 0.98 ? (1 - t) * 6 : 0 };
}
