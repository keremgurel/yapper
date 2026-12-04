import { describe, expect, it } from "vitest";
import { centreLine, penWidth, strokePath } from "./marker-stroke";
import { drawProgress, drawStartS, lineProgress, pushScale } from "./motion";

describe("the marker motion", () => {
  it("draws at frame 32 to 42 for a two-line title, as in the recipe", () => {
    expect(drawStartS(2) * 30).toBeCloseTo(32);
    expect(drawProgress(32 / 30, 2)).toBe(0);
    expect(drawProgress(42 / 30, 2)).toBe(1);
  });

  it("brings the second line in 4 frames after the first", () => {
    expect(lineProgress(4 / 30, 1)).toBe(0);
    expect(lineProgress(26 / 30, 1)).toBeCloseTo(1);
  });

  it("pushes the title from 1 to 1.015", () => {
    expect(pushScale(0)).toBe(1);
    expect(pushScale(3)).toBeCloseTo(1.015);
  });
});

describe("the marker stroke", () => {
  it("climbs from left to right", () => {
    expect(centreLine(1, 0)).toBeLessThan(centreLine(0, 0));
  });

  it("is widest in the middle and thinner at both ends", () => {
    expect(penWidth(0.5, 0)).toBeGreaterThan(penWidth(0, 0));
    expect(penWidth(0.5, 0)).toBeGreaterThan(penWidth(1, 0));
  });

  it("is the same stroke every time", () => {
    expect(strokePath()).toBe(strokePath());
  });
});
