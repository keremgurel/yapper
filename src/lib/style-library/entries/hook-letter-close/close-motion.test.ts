import { describe, expect, it } from "vitest";
import {
  CLOSE_START_S,
  letterOpacity,
  spread,
  SUB_START_S,
  subIn,
  wordBlur,
  wordScale,
} from "./close-motion";

describe("letter close motion", () => {
  it("holds fully spread until the close starts", () => {
    expect(spread(0)).toBe(1);
    expect(spread(CLOSE_START_S)).toBe(1);
  });

  it("overshoots past tight by a few percent, then settles", () => {
    let lowest = 1;
    for (let t = 0; t < 2; t += 1 / 60) lowest = Math.min(lowest, spread(t));
    expect(lowest).toBeLessThan(0);
    expect(lowest).toBeGreaterThan(-0.15);
    expect(spread(1.6)).toBeCloseTo(0, 2);
  });

  it("is sharp and at size once closed", () => {
    expect(wordBlur(0)).toBeGreaterThan(10);
    expect(wordBlur(1.5)).toBeCloseTo(0, 2);
    expect(wordScale(1.5)).toBeCloseTo(1, 2);
  });

  it("fades the middle letter in before the outer ones", () => {
    expect(letterOpacity(0.08, 5, 11)).toBeGreaterThan(
      letterOpacity(0.08, 0, 11),
    );
    expect(letterOpacity(0.5, 0, 11)).toBe(1);
  });

  it("brings the sub line in after the word has closed", () => {
    expect(subIn(SUB_START_S)).toBe(0);
    expect(subIn(SUB_START_S + 1)).toBe(1);
  });
});
