import {
  cubicBezier,
  easeOutSettle,
  easeOvershoot,
  lerp,
  ramp,
} from "../../runtime/easing";
import { springAt } from "../../runtime/spring";
import { SWEEP_DEG } from "./gauge-geometry";

/**
 * The needle-sweep-selftest recipe of video-shotcraft (Apache-2.0) as plain
 * numbers, read in its own frames at 30 fps. One gauge instead of three, so
 * it takes the first gauge's ignition frame.
 */
const FPS = 30;
const easeSnappy = cubicBezier(0.16, 1, 0.3, 1);
const easeSmooth = cubicBezier(0.65, 0, 0.35, 1);
const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;

export const GAUGE_TIMING = {
  /** Ignition: the needle leaves zero. */
  start: 12,
  /** The out swing to the top of the dial. */
  outFrames: 12,
  /** The value locks and pops this long after ignition. */
  settleAfter: 32,
  /** From here the needle is a constant. */
  lockAfter: 46,
  /** The status light turns from testing to ready. */
  readyAt: 60,
  /** The recipe's spring stiffness for the fall back. */
  stiffness: 120,
  /** How far past the true value the needle falls before it swings back. */
  overshootDeg: 8,
} as const;

/** Damping that makes the fall back overshoot by about 8 degrees, whatever the distance. */
export function dampingFor(targetDeg: number): number {
  const p = Math.min(0.5, GAUGE_TIMING.overshootDeg / (SWEEP_DEG - targetDeg));
  const lp = Math.log(p);
  const zeta = -lp / Math.sqrt(Math.PI * Math.PI + lp * lp);
  return 2 * zeta * Math.sqrt(GAUGE_TIMING.stiffness);
}

/** The needle's dial angle at `frame`: out to the top, then a spring back onto the value. */
export function needleAngle(frame: number, targetDeg: number): number {
  const s = GAUGE_TIMING.start;
  if (frame <= s) return 0;
  if (frame <= s + GAUGE_TIMING.outFrames) {
    return SWEEP_DEG * ramp(frame, s, GAUGE_TIMING.outFrames, easeOutCubic);
  }
  if (frame >= s + GAUGE_TIMING.lockAfter) return targetDeg;
  const k = springAt((frame - s - GAUGE_TIMING.outFrames) / FPS, {
    stiffness: GAUGE_TIMING.stiffness,
    damping: dampingFor(targetDeg),
  });
  return lerp(SWEEP_DEG, targetDeg, k);
}

export interface GaugeState {
  /** 0..1, the card rising in. */
  enter: number;
  /** 0..1, the face and outer ring lighting at ignition. */
  on: number;
  needleDeg: number;
  /** Degrees moved since the last frame, for the motion trail. */
  needleSpeed: number;
  /** How far the out swing has lit the ticks, in degrees. */
  sweptDeg: number;
  /** 0..1, lit ticks falling back to their resting brightness. */
  calm: number;
  /** 0..1 of the value the readout shows. */
  count: number;
  /** 0..1 with overshoot, the readout locking on. */
  pop: number;
  /** 0..1, the label fading in. */
  labelIn: number;
  /** 0..1, testing light to ready light. */
  ready: number;
  /** 0..1, the testing light's pulse. */
  pulse: number;
}

export function gaugeState(seconds: number, fraction: number): GaugeState {
  const f = seconds * FPS;
  const s = GAUGE_TIMING.start;
  const target = SWEEP_DEG * fraction;
  const needleDeg = needleAngle(f, target);
  const settle = s + GAUGE_TIMING.settleAfter;
  return {
    enter: ramp(f, 0, 12, easeSnappy),
    on: ramp(f, s - 4, 10),
    needleDeg,
    needleSpeed: needleDeg - needleAngle(f - 1, target),
    sweptDeg: f <= s + GAUGE_TIMING.outFrames ? needleDeg : SWEEP_DEG,
    calm: ramp(f, s + GAUGE_TIMING.outFrames, 24, easeSmooth),
    count: ramp(f, s, GAUGE_TIMING.settleAfter, easeOutSettle),
    pop: ramp(f, settle, 9, easeOvershoot),
    labelIn: ramp(f, settle + 3, 10),
    ready: ramp(f, GAUGE_TIMING.readyAt, 8),
    pulse: 0.5 + 0.5 * Math.cos((f / 14) * Math.PI),
  };
}
