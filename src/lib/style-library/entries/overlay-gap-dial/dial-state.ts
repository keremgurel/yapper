import {
  PEAK,
  dialAt,
  dialVelocity,
  heatAt,
  movingAt,
  tickPulse,
} from "./dial-motion";
import { type DialScale, shownValue, valueAt } from "./dial-scale";
import { ROW, type RowPlan, rowAt } from "./row-layout";

export interface DialState {
  /** Live value, for the ruler. */
  value: number;
  /** The number as shown, snapped to the step. */
  shown: string;
  /** Gap between blocks in design pixels. */
  gap: number;
  /** Gap change per frame, for the blocks' speed blur. */
  gapSpeed: number;
  heat: number;
  pulse: number;
  row: ReturnType<typeof rowAt>;
}

/** Everything on screen at one frame, all from the one dial value. */
export function dialState(
  f: number,
  scale: DialScale,
  plan: RowPlan,
): DialState {
  const dial = dialAt(f);
  // The widest spread is at the peak pull, so the end spacing sits just inside it.
  const travel = (plan.maxGap - ROW.restGap) / PEAK;
  const gap = ROW.restGap + dial * travel;
  const value = valueAt(scale, dial);
  return {
    value,
    shown: shownValue(scale, value),
    gap,
    gapSpeed: dialVelocity(f) * travel,
    heat: heatAt(f),
    pulse: tickPulse(value, scale.step, movingAt(f)),
    row: rowAt(plan.widths, gap),
  };
}
