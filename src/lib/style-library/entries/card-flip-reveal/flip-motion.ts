import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/**
 * The card-flip-reveal technique of video-shotcraft (Apache-2.0) as plain
 * numbers, read in frames at 30 fps. Each card leans back 10 degrees, whips
 * past the turn to 194 degrees and springs back to 180, one card every 12
 * frames.
 */
export const FPS = 30;
const FLIP_AT = 22;
const STAGGER = 12;
const PRE = 4;
const FLIP = 16;
const PEAK_DEG = 194;
const LEAN_DEG = -10;
const LIFT_PX = 60;
const SETTLE = { damping: 15, stiffness: 190 };
const NUMBER_SETTLE = { damping: 18, stiffness: 160 };
/** Our own entrance for a talking head: the cards rise in before they turn. */
const ENTER_FRAMES = 14;
const ENTER_STAGGER = 3;
const ENTER_RISE_PX = 48;
/** The slow push in across the whole recipe. */
const PUSH_FRAMES = 150;

const flipEase = cubicBezier(0.55, 0, 0.3, 1);
const snappy = cubicBezier(0.16, 1, 0.3, 1);
const smooth = cubicBezier(0.65, 0, 0.35, 1);

const startOf = (index: number) => FLIP_AT + index * STAGGER;

/** The frame card `index` lands at 194 degrees and its spring takes over. */
export const landFrame = (index: number) => startOf(index) + PRE + FLIP;

/** The card's turn in degrees: 0, lean back to -10, flip to 194, spring to 180. */
export function angleAt(frame: number, index: number): number {
  const s = startOf(index);
  if (frame < s + PRE) return LEAN_DEG * ramp(frame, s, PRE, easeOutSettle);
  if (frame < s + PRE + FLIP)
    return lerp(LEAN_DEG, PEAK_DEG, ramp(frame, s + PRE, FLIP, flipEase));
  const settle = springAt((frame - landFrame(index)) / FPS, SETTLE);
  return PEAK_DEG - (PEAK_DEG - 180) * settle;
}

export interface FlipPose {
  angle: number;
  /** How far the card lifts toward the camera mid turn, in px. */
  liftPx: number;
  /** 0..1 entrance, and the rise that goes with it. */
  enter: number;
  risePx: number;
  /** Scale of the result number, 1.08 down to 1 as the card lands. */
  numberScale: number;
  /** 0..1, the label on the back rising in four frames after the landing. */
  label: number;
  /** Width of the contact shadow, following the card's width on screen. */
  shadowScale: number;
}

export function flipPose(frame: number, index: number): FlipPose {
  const angle = angleAt(frame, index);
  const land = landFrame(index);
  const enter = ramp(frame, index * ENTER_STAGGER, ENTER_FRAMES, easeOutSettle);
  const cos = Math.abs(Math.cos((angle * Math.PI) / 180));
  return {
    angle,
    liftPx: LIFT_PX * Math.sin((clamp01(angle / 180) * 180 * Math.PI) / 180),
    enter,
    risePx: (1 - enter) * ENTER_RISE_PX,
    numberScale: lerp(
      1.08,
      1,
      springAt((frame - land + 2) / FPS, NUMBER_SETTLE),
    ),
    label: ramp(frame, land + 2, 14, snappy),
    shadowScale: Math.max(0.12, cos),
  };
}

export interface FaceLight {
  /** Black over the face, darker the further it turns from the camera. */
  shade: number;
  /** 0..1 strength of the narrow light band, peaking edge on. */
  band: number;
  /** Where the band sits across the face, in percent. */
  bandAt: number;
}

/** Light on one face at `angle` degrees from facing the camera. The dark face takes more shade than the light one. */
export function faceLight(angle: number, dark: boolean): FaceLight {
  const cos = Math.abs(Math.cos((angle * Math.PI) / 180));
  return {
    shade: (1 - cos) * (dark ? 0.55 : 0.4),
    band: Math.max(0, 1 - Math.abs(angle - 90) / 34),
    bandAt: lerp(-20, 120, clamp01((angle - 56) / 68)),
  };
}

/** The whole row pushes in 3% across the recipe's five seconds. */
export const pushAt = (frame: number) =>
  1 + 0.03 * ramp(frame, 0, PUSH_FRAMES, smooth);

/** The frame the last of `count` cards has settled. */
export const settledFrame = (count: number) => landFrame(count - 1) + 10;
