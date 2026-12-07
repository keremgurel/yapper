import { easeOvershoot, ramp } from "../../runtime/easing";
import { inOutQuad, outCubic } from "./curves";

/** The bloom-then-slam beat runs on a 156 frame clock; its fractions become frames here. */
const BEAT = 156;
const at = (fraction: number) => fraction * BEAT;

/** The slam starts here, in frames at 30 fps, and is over in about 0.36 s. */
export const SLAM_START = 156;
export const SLAM_LENGTH = at(0.07);
/** The bloom rises for the half of the beat before the slam. */
const RISE_LENGTH = at(0.52);
/** Nothing is written for about 0.6 s around the slam. */
export const AFTER_SLAM_GAP = at(0.13);

export interface SlamState {
  /** 0 before, 1 once the field is pressed to near black. */
  flip: number;
  /** The bloom's rise from below the frame, 0 to 1. */
  rise: number;
  /** The bloom's short press with an overshoot, 0 to about 1.08. */
  squash: number;
  /** Two slow sideways drifts, -1 to 1, so the bloom moves inside itself. */
  drift: number;
  driftSlow: number;
}

export function slamAt(f: number): SlamState {
  const t = f / BEAT;
  return {
    flip: ramp(f, SLAM_START, SLAM_LENGTH, inOutQuad),
    rise: ramp(f, SLAM_START - RISE_LENGTH, RISE_LENGTH, outCubic),
    squash: ramp(f, SLAM_START, SLAM_LENGTH + at(0.06), easeOvershoot),
    drift: Math.sin(t * Math.PI * 2.2),
    driftSlow: Math.sin(t * Math.PI * 1.6 + 1.1),
  };
}
