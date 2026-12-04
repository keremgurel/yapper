import { describe, expect, it } from "vitest";
import { SWEEP_DEG } from "./gauge-geometry";
import { GAUGE_TIMING, gaugeState, needleAngle } from "./gauge-motion";
import { formatTick, formatValue, parseReading } from "./reading";

const at = (frame: number) => frame / 30;

describe("the needle self-test", () => {
  it("rests at zero until ignition at frame 12", () => {
    expect(needleAngle(0, 167)).toBe(0);
    expect(needleAngle(12, 167)).toBe(0);
  });

  it("swings the full 270 degree arc in 12 frames", () => {
    expect(needleAngle(24, 167)).toBeCloseTo(SWEEP_DEG);
  });

  it("falls about 8 degrees past the value, then settles on it", () => {
    const target = 0.62 * SWEEP_DEG;
    let lowest = SWEEP_DEG;
    for (let f = 24; f < 58; f += 0.25)
      lowest = Math.min(lowest, needleAngle(f, target));
    expect(target - lowest).toBeGreaterThan(6);
    expect(target - lowest).toBeLessThan(9);
    expect(needleAngle(58, target)).toBe(target);
    expect(needleAngle(140, target)).toBe(target);
  });

  it("holds every value still after the lock", () => {
    const a = gaugeState(at(80), 0.62);
    const b = gaugeState(at(130), 0.62);
    expect(a.needleDeg).toBe(b.needleDeg);
    expect(a.count).toBe(1);
    expect(a.pop).toBe(1);
    expect(a.needleSpeed).toBe(0);
  });

  it("counts the readout up to the value as the needle lands", () => {
    const settle = GAUGE_TIMING.start + GAUGE_TIMING.settleAfter;
    expect(gaugeState(at(GAUGE_TIMING.start), 0.5).count).toBe(0);
    expect(gaugeState(at(settle), 0.5).count).toBe(1);
  });

  it("handles a full dial without breaking the spring", () => {
    expect(Number.isFinite(needleAngle(30, SWEEP_DEG))).toBe(true);
    expect(needleAngle(60, SWEEP_DEG)).toBe(SWEEP_DEG);
  });
});

describe("parseReading", () => {
  it("reads a value and a maximum", () => {
    expect(parseReading("8.4", "10")).toMatchObject({
      value: 8.4,
      max: 10,
      decimals: 1,
    });
    expect(parseReading("62", "")?.fraction).toBeCloseTo(0.62);
    expect(parseReading("1,250", "2,000")?.fraction).toBeCloseTo(0.625);
  });

  it("clamps past the top and returns null without a number", () => {
    expect(parseReading("140", "100")?.fraction).toBe(1);
    expect(parseReading("soon", "100")).toBeNull();
  });

  it("prints values and tick labels", () => {
    expect(formatValue(1250, 0)).toBe("1,250");
    expect(formatTick(5)).toBe("5");
    expect(formatTick(3.3333)).toBe("3.3");
    expect(formatTick(250000)).toBe("250K");
    expect(formatTick(2_000_000)).toBe("2M");
  });
});
