import { describe, expect, it } from "vitest";
import { buildChart, niceRange } from "./chart-model";
import { landingState, spikeState, streamState } from "./live-motion";
import { LIVE_TIMING, WORLD_END, worldAt } from "./live-timing";
import { parseSeries } from "./series";
import { formatLike, parseValueText } from "./value-text";

const chart = buildChart(
  "12, 15, 14, 18, 17, 21, 20, 24, 23, 27, 31, 90",
  "48.2K",
);

describe("the flow", () => {
  it("moves 8 recipe px a frame until the brake, then stops without a jolt", () => {
    expect(worldAt(11) - worldAt(10)).toBeCloseTo(8);
    expect(worldAt(105) - worldAt(104)).toBeCloseTo(
      8 * (1 - (13 / 14) ** 3) * (14 / 3),
      3,
    );
    expect(worldAt(118)).toBe(WORLD_END);
    expect(worldAt(160)).toBe(WORLD_END);
  });

  it("lands the line exactly on the final value", () => {
    expect(chart.valueAt(WORLD_END)).toBeCloseTo(48200, 0);
  });
});

describe("the axis", () => {
  it("rounds up to three even steps", () => {
    expect(niceRange(45.8)).toBe(60);
    expect(niceRange(97)).toBe(150);
    expect(niceRange(2700)).toBe(3000);
  });

  it("breaks before the stop and rescales so the final value fits", () => {
    expect(chart.pierceFrame).not.toBeNull();
    expect(chart.pierceFrame!).toBeGreaterThan(LIVE_TIMING.preAxisFrame);
    expect(chart.rangeEnd).toBeGreaterThan(48200);
    expect(streamState(LIVE_TIMING.rescaleAt - 1, chart).range).toBe(
      chart.rangeStart,
    );
    expect(streamState(LIVE_TIMING.rescaleAt + 14, chart).range).toBe(
      chart.rangeEnd,
    );
  });

  it("skips the rescale when the series never breaks the axis", () => {
    const calm = buildChart("90, 80, 70, 60", "60");
    expect(calm.pierceFrame).toBeNull();
    expect(calm.rangeEnd).toBe(calm.rangeStart);
    expect(calm.landAt).toBe(LIVE_TIMING.landAtCalm);
  });
});

describe("the beats", () => {
  it("heats the readout only while the spike passes", () => {
    expect(spikeState(20).hot).toBeLessThan(1e-6);
    expect(spikeState(57).hot).toBeGreaterThan(0.9);
    expect(spikeState(100).hot).toBeLessThan(0.01);
    expect(spikeState(80).tagIn).toBe(1);
  });

  it("holds everything still for 36 frames before the end apart from the push", () => {
    const a = landingState(LIVE_TIMING.end - 36, chart);
    expect(a.mark).toBe(1);
    expect(a.tag).toBe(1);
    expect(streamState(LIVE_TIMING.end - 36, chart).kick).toBe(0);
    expect(landingState(LIVE_TIMING.end, chart).push).toBeCloseTo(1.018);
  });
});

describe("parsing", () => {
  it("reads values with prefixes, magnitudes and words", () => {
    expect(parseValueText("48.2K views")).toMatchObject({
      value: 48200,
      head: "48.2K",
      tail: "views",
      decimals: 1,
    });
    expect(parseValueText("$12,480")).toMatchObject({
      prefix: "$",
      value: 12480,
      tail: "",
    });
    expect(parseValueText("soon")).toBeNull();
  });

  it("prints live numbers like the final value", () => {
    expect(formatLike(10712, parseValueText("48.2K"))).toBe("10.7K");
    expect(formatLike(9050.4, parseValueText("$12,480"))).toBe("$9,050");
  });

  it("falls back to the default series", () => {
    expect(parseSeries("")).toHaveLength(12);
    expect(parseSeries("3, -2, 8")).toEqual([3, 0, 8]);
  });
});
