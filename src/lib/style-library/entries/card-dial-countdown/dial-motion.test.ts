import { describe, expect, it } from "vitest";
import {
  accentTint,
  arcOpacity,
  dialAngle,
  digitPose,
  scatter,
  wordWindows,
} from "./dial-motion";
import { dialNumbers } from "./dial-numbers";
import { dialGeometry } from "./layout";

const geometry = dialGeometry(1240, dialNumbers("5").labels, "5 minutes");

describe("the dial", () => {
  it("winds up 3 degrees, then sweeps to 0 with a small overshoot", () => {
    expect(dialAngle(0)).toBeCloseTo(96);
    expect(dialAngle(5)).toBeCloseTo(99);
    const angles = Array.from({ length: 60 }, (_, f) => dialAngle(5 + f));
    const lowest = Math.min(...angles);
    expect(lowest).toBeLessThan(-1);
    expect(lowest).toBeGreaterThan(-4);
    expect(Math.abs(dialAngle(70))).toBeLessThan(0.3);
  });

  it("shows numbers by angle and hides them past 70 degrees", () => {
    expect(arcOpacity(0)).toBe(1);
    expect(arcOpacity(48)).toBe(1);
    expect(arcOpacity(-70)).toBe(0);
  });

  it("lands the creator's number at the start of the line", () => {
    const end = digitPose(60, 6, 6, geometry);
    expect(end.x).toBeCloseTo(geometry.slotLeft);
    expect(end.y).toBeCloseTo(geometry.slotY);
    expect(end.anchor).toBe(1);
    expect(end.rotateDeg).toBeCloseTo(0);
    expect(end.size).toBe(geometry.titleSize);
  });

  it("scatters the others in place, before the landing number leaves", () => {
    expect(scatter(31)).toBeGreaterThan(0);
    const before = digitPose(44, 5, 6, geometry);
    expect(before.opacity).toBe(0);
    expect(before.blurPx).toBeCloseTo(6);
  });

  it("brings the words in overlapping windows and tints the last one after", () => {
    expect(wordWindows(3)).toEqual([
      { start: 42, length: 14 },
      { start: 46, length: 14 },
      { start: 50, length: 16 },
    ]);
    expect(accentTint(64, 3)).toBe(0);
    expect(accentTint(76, 3)).toBeCloseTo(1);
  });
});

describe("dialNumbers", () => {
  it("rebuilds the card's countdown around a 5", () => {
    expect(dialNumbers("5")).toEqual({
      labels: ["45", "35", "28", "22", "17", "10", "5", "4", "3"],
      heroIndex: 6,
    });
  });

  it("keeps prefixes and suffixes and stays within four digits", () => {
    const money = dialNumbers("$9").labels;
    expect(money[0]).toBe("$81");
    const big = dialNumbers("2026").labels;
    expect(big.every((label) => label.replace(/\D/g, "").length <= 4)).toBe(
      true,
    );
    expect(big[6]).toBe("2026");
  });

  it("leaves empty places past zero", () => {
    expect(dialNumbers("1").labels.slice(7)).toEqual(["0", ""]);
  });
});
