import { describe, expect, it } from "vitest";
import { MAX_ROW_W, chipLayout, packRows, parseChoices } from "./chip-layout";
import { otherOpacity, pickedPose } from "./chip-motion";

describe("the chip select layout", () => {
  it("lays five short options out as 3 and 2", () => {
    expect(packRows([200, 200, 200, 200, 200])).toEqual([
      [0, 1, 2],
      [3, 4],
    ]);
  });

  it("wraps a row that would leave the column", () => {
    const rows = packRows([500, 500, 500]);
    expect(rows).toEqual([[0], [1], [2]]);
  });

  it("keeps every chip inside the frame margins", () => {
    const labels = [
      "Two-year commitment",
      "Monthly billing",
      "Annual billing",
      "Student",
      "Nonprofit rate",
      "Team",
    ];
    const layout = chipLayout(labels, 0, 150, "How would you pay?", "$34.44");
    for (const chip of layout.chips) {
      expect(chip.x).toBeGreaterThanOrEqual((1080 - MAX_ROW_W) / 2 - 0.5);
      expect(chip.x + chip.width).toBeLessThanOrEqual(
        1080 - (1080 - MAX_ROW_W) / 2 + 0.5,
      );
    }
  });

  it("puts the picked chip on the question's line", () => {
    expect(chipLayout(["A", "B"], 0, 150, "Q", "$1").settledY).toBe(192);
  });

  it("reads one option per line, six at most", () => {
    expect(parseChoices(" a \n\nb\nc\nd\ne\nf\ng")).toEqual([
      "a",
      "b",
      "c",
      "d",
      "e",
      "f",
    ]);
  });
});

describe("the press", () => {
  it("flashes grey on frame 56 only", () => {
    expect(pickedPose(55.5).flash).toBe(0);
    expect(pickedPose(56).flash).toBe(1);
    expect(pickedPose(56.9).flash).toBe(1);
    expect(pickedPose(57).flash).toBe(0);
  });

  it("turns dark linearly over 5 frames and bounces back to exactly 1", () => {
    expect(pickedPose(59.5).dark).toBeCloseTo(0.5);
    expect(pickedPose(62).dark).toBe(1);
    expect(pickedPose(61.5).scale).toBeCloseTo(1.04, 3);
    expect(pickedPose(66).scale).toBeCloseTo(1, 6);
  });

  it("dims the rest to 18% in place, then clears them", () => {
    expect(otherOpacity(80, 1)).toBeCloseTo(0.18);
    expect(otherOpacity(111, 1)).toBe(0);
  });

  it("settles the picked chip at 88%", () => {
    expect(pickedPose(140).scale).toBeCloseTo(0.88);
    expect(pickedPose(140).lift).toBe(1);
  });
});
