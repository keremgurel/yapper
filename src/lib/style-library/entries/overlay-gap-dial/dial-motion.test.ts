import { describe, expect, it } from "vitest";
import {
  GROW_END,
  HOLD_END,
  PEAK,
  PRE,
  PRE_END,
  dialAt,
  heatAt,
} from "./dial-motion";
import { dialScale, niceStep, readoutChars, shownValue } from "./dial-scale";
import { dialState } from "./dial-state";
import { ROW, parseBlocks, planRow, rowAt } from "./row-layout";

describe("the dial", () => {
  it("rests, winds back, pulls past the end and holds", () => {
    expect(dialAt(0)).toBeCloseTo(0, 9);
    expect(dialAt(PRE_END)).toBeCloseTo(PRE, 6);
    expect(dialAt(GROW_END)).toBeCloseTo(PEAK, 6);
    expect(dialAt(HOLD_END - 1)).toBeCloseTo(PEAK, 6);
  });

  it("springs back onto the end value, dipping just under it, and stays", () => {
    let lowest = PEAK;
    for (let f = HOLD_END; f < 150; f += 0.5)
      lowest = Math.min(lowest, dialAt(f));
    expect(lowest).toBeLessThan(1);
    expect(lowest).toBeGreaterThan(0.98);
    expect(Math.abs(dialAt(149) - 1)).toBeLessThan(0.005);
  });

  it("is hot while turning and cold at rest", () => {
    expect(heatAt(48)).toBe(1);
    expect(heatAt(10)).toBe(0);
    expect(heatAt(80)).toBe(0);
  });
});

describe("the readout", () => {
  it("picks dial clicks from the range", () => {
    expect(niceStep(2, true)).toBe(2);
    expect(niceStep(0.09, true)).toBe(1);
    expect(niceStep(0.3, false)).toBe(0.5);
    expect(dialScale(12, 104).step).toBe(2);
    expect(dialScale(3, 7).step).toBe(1);
  });

  it("snaps to the step and never goes below zero", () => {
    const scale = dialScale(0, 10);
    expect(shownValue(scale, -0.4)).toBe("0");
    expect(shownValue(scale, 6.6)).toBe("7");
    expect(shownValue(dialScale(0.5, 2.5), 1.27)).toBe("1.25");
    expect(readoutChars(dialScale(4, 120))).toBe(3);
  });
});

describe("the row", () => {
  it("keeps three to five words", () => {
    expect(parseBlocks("a\n\nb\nc\nd\ne\nf")).toHaveLength(5);
  });

  it("stays inside the frame at full spread with room to travel", () => {
    const words = ["Script", "Film", "Edit", "Post", "Repurpose"];
    const plan = planRow(words);
    const wide = rowAt(plan.widths, plan.maxGap);
    expect(wide.startX).toBeGreaterThanOrEqual(90 - 0.5);
    expect(wide.startX + wide.total).toBeLessThanOrEqual(990 + 0.5);
    expect(plan.maxGap).toBeGreaterThanOrEqual(ROW.minTravel);
  });

  it("moves the number and the gap on the same frame", () => {
    const scale = dialScale(4, 30);
    const plan = planRow(["Script", "Film", "Edit"]);
    const peak = dialState(GROW_END + 4, scale, plan);
    expect(peak.gap).toBeCloseTo(plan.maxGap, 4);
    const end = dialState(149, scale, plan);
    expect(end.shown).toBe("30");
    expect(end.gap).toBeLessThan(plan.maxGap);
    expect(end.gap).toBeGreaterThan(plan.maxGap * 0.85);
    const rest = dialState(0, scale, plan);
    expect(rest.shown).toBe("4");
    expect(rest.gap).toBe(ROW.restGap);
  });
});
