import { describe, expect, it } from "vitest";
import { parseWords } from "./parse-words";
import {
  fitScale,
  MAX_SCALE,
  pillWidths,
  TEXT_WIDTH,
  UNIT,
} from "./pill-layout";
import {
  FIRST_SWAP_S,
  ghostState,
  inOutCubic,
  MIN_PACE,
  pillWidthAt,
  STEP_S,
  SWAP_S,
  swapTiming,
  wheelPosition,
} from "./pill-motion";

describe("the pill swap", () => {
  it("reads one word per line and drops blanks", () => {
    expect(parseWords(" a \n\nb\n")).toEqual(["a", "b"]);
    expect(parseWords("1\n2\n3\n4\n5\n6\n7\n8")).toHaveLength(6);
  });

  it("keeps the recipe's pace on its own 5 second clip with four words", () => {
    const t = swapTiming(4, 5);
    expect(t.firstS).toBeCloseTo(1.25);
    expect(t.stepS).toBeCloseTo(1.1);
    expect(t.swapS).toBeCloseTo(0.6);
  });

  it("speeds up evenly on a short clip, but not past its floor", () => {
    expect(swapTiming(4, 4).stepS).toBeLessThan(STEP_S);
    expect(swapTiming(6, 1).stepS).toBeCloseTo(STEP_S * MIN_PACE);
  });

  it("turns one word per swap and eases both ends", () => {
    const t = swapTiming(4, 5);
    expect(wheelPosition(1, 4, t)).toBe(0);
    expect(wheelPosition(FIRST_SWAP_S + SWAP_S / 2, 4, t)).toBeCloseTo(0.5);
    expect(wheelPosition(5, 4, t)).toBeCloseTo(3);
    expect(inOutCubic(0.1)).toBeLessThan(0.1);
    expect(inOutCubic(0.9)).toBeGreaterThan(0.9);
  });

  it("eases the width between neighbouring words", () => {
    expect(pillWidthAt(0, [100, 200])).toBe(100);
    expect(pillWidthAt(0.5, [100, 200])).toBe(150);
    expect(pillWidthAt(1, [100, 200])).toBe(200);
    expect(pillWidthAt(4, [100, 200])).toBe(200);
  });

  it("drifts the ghosts at half speed and fades them mid swap", () => {
    expect(ghostState(2).settle).toBe(1);
    expect(ghostState(1.4).drift).toBeCloseTo(0.2);
    expect(ghostState(1.5).settle).toBeCloseTo(0.4);
  });

  it("fits the widest moment inside the margins", () => {
    expect(fitScale({ before: 40, after: 40, words: [60] })).toBe(MAX_SCALE);
    const line = { before: 200, after: 200, words: [120, 220] };
    const widest =
      400 + Math.max(...pillWidths(line.words)) + UNIT.pillMargin * 2;
    expect(widest * fitScale(line)).toBeCloseTo(TEXT_WIDTH);
  });
});
