import { LIVE_TIMING, WORLD_END, worldAt } from "./live-timing";
import { monotoneCurve, parseSeries } from "./series";
import { swing } from "./signal";
import { parseValueText, type ValueText } from "./value-text";

export interface ChartModel {
  final: ValueText | null;
  /** The value the line shows at world x (recipe pixels). */
  valueAt: (x: number) => number;
  /** The top of the axis before and after the rescale. Equal when nothing broke out. */
  rangeStart: number;
  rangeEnd: number;
  /** The frame the head first climbs past the top of the axis, or null. */
  pierceFrame: number | null;
  landAt: number;
}

/** A spike unit as a share of the highest trend value before the spike has passed. */
const SPIKE_UNIT = 0.32;

/** An axis top made of three even steps of 1, 2, 2.5 or 5 times a power of ten, at least `v`. */
export function niceRange(v: number): number {
  if (!(v > 0)) return 3;
  const raw = v / 3;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw);
  return 3 * (step ?? 10 * pow);
}

const maxOver = (f: (x: number) => number, from: number, to: number) => {
  let best = -Infinity;
  for (let x = from; x <= to; x += 2) best = Math.max(best, f(x));
  return best;
};

/**
 * The chart for a series and a final value. The series is only a shape: it
 * is scaled so its last point is the final value, which is where the head
 * stops.
 */
export function buildChart(seriesText: string, valueText: string): ChartModel {
  const final = parseValueText(valueText);
  const raw = parseSeries(seriesText);
  const last = raw[raw.length - 1];
  const scale = final && last > 0 ? final.value / last : 1;
  const trend = monotoneCurve(
    raw.map((v) => v * scale),
    WORLD_END,
  );
  const unit = SPIKE_UNIT * Math.max(1e-9, maxOver(trend, 0, worldAt(70)));
  const valueAt = (x: number) => Math.max(0, trend(x) + unit * swing(x));

  const rangeStart = niceRange(
    maxOver(valueAt, 0, worldAt(LIVE_TIMING.preAxisFrame)) * 1.08,
  );
  let pierceFrame: number | null = null;
  for (let f = 0; f <= LIVE_TIMING.freeze1; f += 0.25) {
    if (valueAt(worldAt(f)) > rangeStart) {
      pierceFrame = f;
      break;
    }
  }
  const rangeEnd =
    pierceFrame === null
      ? rangeStart
      : niceRange(maxOver(valueAt, 0, WORLD_END) * 1.08);
  return {
    final,
    valueAt,
    rangeStart,
    rangeEnd,
    pierceFrame,
    landAt: pierceFrame === null ? LIVE_TIMING.landAtCalm : LIVE_TIMING.landAt,
  };
}
