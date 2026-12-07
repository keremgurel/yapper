import {
  cubicBezier,
  easeOutSettle,
  easeOvershoot,
  lerp,
  ramp,
} from "../../runtime/easing";
import type { ChartModel } from "./chart-model";
import { LIVE_TIMING, worldAt } from "./live-timing";
import { burstK, PEAK_X } from "./signal";

/** The recipe's eases. `easeOutSettle` is its EASE.out. */
const easeSnappy = cubicBezier(0.16, 1, 0.3, 1);
const easeSmooth = cubicBezier(0.65, 0, 0.35, 1);

/** The flow and the axis on one frame. */
export interface StreamState {
  /** The head's world x, recipe pixels. */
  head: number;
  /** 1 while flowing, 0 once stopped. */
  live: number;
  /** The axis top on this frame. */
  range: number;
  /** 0..1, the graticule opening and the card rising in. */
  on: number;
  enter: number;
  /** Vertical shake in px on the frames after the line breaks the axis. */
  kick: number;
  /** 0..1, the axis top lit as broken until the rescale. */
  broken: number;
  /** 0..1, the old ticks leaving and the new ones arriving. */
  rescale: number;
  pulse: number;
}

export function streamState(frame: number, chart: ChartModel): StreamState {
  const { freeze0, freeze1, rescaleAt, rescaleFrames, onFrames } = LIVE_TIMING;
  const rescale =
    chart.pierceFrame === null
      ? 0
      : ramp(frame, rescaleAt, rescaleFrames, easeSnappy);
  const since = chart.pierceFrame === null ? -1 : frame - chart.pierceFrame;
  return {
    head: worldAt(frame),
    live: 1 - ramp(frame, freeze0, freeze1 - freeze0, easeOutSettle),
    range: lerp(chart.rangeStart, chart.rangeEnd, rescale),
    on: ramp(frame, 0, onFrames, easeSnappy),
    enter: ramp(frame, 0, 12, easeSnappy),
    kick:
      since >= 0 && since < 14
        ? 6 * Math.exp(-since / 3.4) * Math.sin(since * 1.8)
        : 0,
    broken: since >= 0 ? ramp(since, 0, 8, easeSnappy) * (1 - rescale) : 0,
    rescale,
    pulse: 0.5 + 0.5 * Math.cos((frame / 24) * Math.PI * 2),
  };
}

/** The spike as the head writes it and after. */
export interface SpikeState {
  /** 0..1, how hot the readout and head are right now. */
  hot: number;
  /** The readout's scale while hot. */
  readScale: number;
  /** 0..1 with overshoot, the spike tag popping out after the head passes the top. */
  tagIn: number;
}

export function spikeState(frame: number): SpikeState {
  const head = worldAt(frame);
  const k = Math.max(
    burstK(head),
    0.8 * burstK(head - 30),
    0.5 * burstK(head - 60),
  );
  const passFrame = (PEAK_X - worldAt(0)) / LIVE_TIMING.speed;
  return {
    hot: easeOutSettle(Math.min(1, k * 1.6)),
    readScale: 1 + 0.08 * k,
    tagIn: ramp(frame, passFrame + 3, 14, easeOvershoot),
  };
}

/** The final value landing. */
export interface LandingState {
  /** 0..1 with overshoot, the end mark. */
  mark: number;
  /** 0..1, the ring spreading from the mark. */
  ripple: number;
  /** 0..1 with overshoot, the value tag. */
  tag: number;
  /** Past 0.5 the readout shows the final value as written. */
  lock: number;
  /** The slow push in on the card while it holds. */
  push: number;
}

export function landingState(frame: number, chart: ChartModel): LandingState {
  const at = chart.landAt;
  return {
    mark: ramp(frame, at, 12, easeOvershoot),
    ripple: ramp(frame, at + 2, 20, easeOutSettle),
    tag: ramp(frame, at + 2, 12, easeOvershoot),
    lock: ramp(frame, at, 9, easeOvershoot),
    push: lerp(1, 1.018, ramp(frame, at, LIVE_TIMING.end - at, easeSmooth)),
  };
}

/** The readout's live number: sampled every 3 frames and held, like a real meter. */
export const heldValue = (frame: number, chart: ChartModel): number =>
  chart.valueAt(worldAt(Math.floor(frame / 3) * 3));
