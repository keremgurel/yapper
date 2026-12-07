import { describe, expect, it } from "vitest";
import {
  FIRST_STEP_S,
  MIN_GAP_S,
  ROLL_S,
  STEP_GAP_S,
  mixHex,
  reelAt,
  rollEase,
  rowLook,
  stepStarts,
} from "./reel-motion";
import {
  MAX_SIZE,
  MAX_WORDS,
  TEXT_WIDTH,
  clampCenter,
  parseWords,
  rollLayout,
} from "./roll-layout";

describe("the word roll motion", () => {
  it("overshoots a little and settles on the row", () => {
    expect(rollEase(0)).toBeCloseTo(0);
    expect(rollEase(1)).toBeCloseTo(1);
    const peak = Math.max(
      ...Array.from({ length: 50 }, (_, i) => rollEase(i / 50)),
    );
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThan(1.05);
  });

  it("is mostly there a third of the way into a roll", () => {
    expect(rollEase(1 / 3)).toBeGreaterThan(0.85);
  });

  it("starts rolls a second apart from 0.8 s on a long enough clip", () => {
    expect(stepStarts(3, 5.1)).toEqual([
      FIRST_STEP_S,
      FIRST_STEP_S + STEP_GAP_S,
      FIRST_STEP_S + 2 * STEP_GAP_S,
    ]);
    expect(stepStarts(0, 5)).toEqual([]);
  });

  it("squeezes the gaps on a short clip but never below the reading time", () => {
    const starts = stepStarts(5, 4);
    expect(starts[1] - starts[0]).toBeCloseTo(MIN_GAP_S);
  });

  it("adds whole rows: on the first word before, on the last after", () => {
    const starts = stepStarts(3, 5);
    expect(reelAt(0, starts)).toBeCloseTo(0);
    expect(reelAt(starts[0] + ROLL_S, starts)).toBeCloseTo(1);
    expect(reelAt(10, starts)).toBeCloseTo(3);
  });

  it("only tints the middle word once it has nearly landed", () => {
    expect(rowLook(0, 0).tint).toBe(1);
    expect(rowLook(0.45, 0).tint).toBe(0);
    expect(rowLook(1, 0).blur).toBe(3);
    expect(rowLook(3, 0).blur).toBe(5);
    expect(rowLook(5, 0).opacity).toBe(0.1);
  });

  it("mixes two colours", () => {
    expect(mixHex("#000000", "#FFFFFF", 0.5)).toBe("#808080");
    expect(mixHex("#102030", "#FFFFFF", 0)).toBe("#102030");
  });
});

describe("the word roll layout", () => {
  it("keeps a short start and the reel on one line", () => {
    const layout = rollLayout("Speak to", ["Founders", "One person"]);
    expect(layout.inline).toBe(true);
    expect(layout.size).toBeLessThanOrEqual(MAX_SIZE);
    expect(layout.size * 0.56 * 18).toBeLessThanOrEqual(TEXT_WIDTH);
  });

  it("puts a long start on its own lines", () => {
    const layout = rollLayout("Every single video I make is for", [
      "Founders",
      "One person",
    ]);
    expect(layout.inline).toBe(false);
  });

  it("keeps the window inside the frame", () => {
    const layout = rollLayout("Speak to", ["Founders"]);
    expect(clampCenter(0, layout)).toBeGreaterThan(layout.row * 1.5);
    expect(clampCenter(5000, layout)).toBeLessThan(1920 - layout.row * 1.5);
  });

  it("drops extra middle words but keeps the one it lands on", () => {
    const words = parseWords("a\nb\n\nc\nd\ne\nf\ng\nlast");
    expect(words).toHaveLength(MAX_WORDS);
    expect(words[words.length - 1]).toBe("last");
  });
});
