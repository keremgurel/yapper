import type { ChartModel } from "./chart-model";
import { HEAD, PH, R_TO_PX, yOf } from "./plot-geometry";
import { PEAK_X, SPIKE_END, SPIKE_START } from "./signal";

type Point = [x: number, y: number, world: number];

export interface TracePaths {
  line: string;
  area: string;
  /** Only the spike, once the head has written it. */
  spike: string;
  /** The newest stretch behind the head, drawn brightest. */
  fresh: string;
  headY: number;
  /** The spike's top on the plot, and whether it is still in view. */
  peak: { x: number; y: number; world: number; visible: boolean };
}

/** Plot px between samples. */
const STEP = 3;
/** The fresh stretch, the recipe's 284 px scaled to this plot. */
export const FRESH_PX = 284 * R_TO_PX;

const toD = (points: Point[]) =>
  points
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");

/** The line left of the head for a head at world `head` and an axis top `range`. */
export function tracePaths(
  chart: ChartModel,
  head: number,
  range: number,
): TracePaths {
  const worldOf = (px: number) => head - (HEAD - px) / R_TO_PX;
  const points: Point[] = [];
  for (let px = 0; px < HEAD; px += STEP) {
    const w = worldOf(px);
    points.push([px, yOf(chart.valueAt(w), range), w]);
  }
  const headY = yOf(chart.valueAt(head), range);
  points.push([HEAD, headY, head]);
  const line = toD(points);
  const spikePts = points.filter(
    ([, , w]) => w >= SPIKE_START + 10 && w <= Math.min(head, SPIKE_END - 10),
  );
  const peakX = HEAD - (head - PEAK_X) * R_TO_PX;
  return {
    line,
    area: `${line} L${HEAD},${PH} L0,${PH} Z`,
    spike: spikePts.length > 1 ? toD(spikePts) : "",
    fresh: toD(points.filter(([x]) => x >= HEAD - FRESH_PX)),
    headY,
    peak: {
      x: peakX,
      y: yOf(chart.valueAt(PEAK_X), range),
      world: PEAK_X,
      visible: head >= PEAK_X && peakX > 20,
    },
  };
}
