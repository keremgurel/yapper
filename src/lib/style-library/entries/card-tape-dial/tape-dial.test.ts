import { describe, expect, it } from "vitest";
import { inkFor } from "./ink-for";
import { readoutShown, remaining, SETTLED_S } from "./tape-motion";
import {
  formatNumber,
  MAJOR_PX,
  niceFloor,
  tapeScale,
  ticksAt,
} from "./tape-scale";

describe("the tape scale", () => {
  it("picks 1, 2 or 5 times a power of ten", () => {
    expect(niceFloor(1.5)).toBe(1);
    expect(niceFloor(12.4)).toBe(10);
    expect(niceFloor(2000)).toBe(2000);
    expect(niceFloor(0.7)).toBe(0.5);
  });

  it("puts about five numbered ticks below the value", () => {
    expect(tapeScale(7.5)).toEqual({ major: 1, minors: 10, decimals: 0 });
    expect(tapeScale(30)).toEqual({ major: 5, minors: 5, decimals: 0 });
    expect(tapeScale(3)).toMatchObject({ major: 0.5, decimals: 1 });
  });

  it("lays ticks out around the pointer and none under zero", () => {
    const scale = tapeScale(7.5);
    const ticks = ticksAt(7, scale, 500);
    const seven = ticks.find((t) => t.label === "7");
    expect(seven?.x).toBeCloseTo(0);
    expect(ticks.find((t) => t.label === "8")?.x).toBeCloseTo(MAJOR_PX);
    expect(
      ticksAt(0.5, scale, 500).every((t) => t.x >= -0.5 * MAJOR_PX - 1e-6),
    ).toBe(true);
    expect(ticks.filter((t) => t.kind === "half").length).toBeGreaterThan(0);
  });

  it("groups thousands", () => {
    expect(formatNumber(10000, 0)).toBe("10,000");
    expect(formatNumber(2.5, 1)).toBe("2.5");
  });
});

describe("the flick", () => {
  it("starts a full travel away, moving fast", () => {
    expect(remaining(0)).toBeCloseTo(1);
    expect(remaining(0.1)).toBeLessThan(0.75);
  });

  it("overshoots a little, then settles on the value", () => {
    let low = 1;
    for (let t = 0; t < 3; t += 0.01) low = Math.min(low, remaining(t));
    expect(low).toBeLessThan(-0.01);
    expect(low).toBeGreaterThan(-0.05);
    expect(Math.abs(remaining(2))).toBeLessThan(0.005);
  });

  it("lands the readout after the tape brakes", () => {
    expect(readoutShown(0.3).opacity).toBe(0);
    expect(readoutShown(SETTLED_S + 0.6).blur).toBeLessThan(0.5);
  });

  it("prints dark on a light tape and white on a dark one", () => {
    expect(inkFor("#F5F6F8")).toBe("#15171C");
    expect(inkFor("#16181D")).toBe("#FFFFFF");
  });
});
