import { describe, expect, it } from "vitest";
import {
  BEATS_S,
  HEAVY,
  pumpScale,
  pumpWeight,
  stress,
  THIN,
  wordIn,
} from "./pump-motion";

describe("weight pump motion", () => {
  it("is thin before the first beat", () => {
    expect(pumpWeight(0.3)).toBe(THIN);
    expect(pumpScale(0.3)).toBe(1);
  });

  it("hits heavy on each beat and falls back between them", () => {
    for (const beat of BEATS_S)
      expect(stress(beat + 0.08)).toBeGreaterThan(0.95);
    expect(stress(BEATS_S[0] + 0.34)).toBeLessThan(0.2);
    expect(stress(BEATS_S[1] + 0.34)).toBeLessThan(0.2);
  });

  it("holds heavy and at size after the third beat", () => {
    expect(pumpWeight(2.5)).toBe(HEAVY);
    expect(pumpScale(2.5)).toBeCloseTo(1, 5);
  });

  it("swells a little on a hit", () => {
    expect(pumpScale(BEATS_S[1] + 0.07)).toBeGreaterThan(1.06);
  });

  it("brings the words in one after another", () => {
    expect(wordIn(0.05, 0).opacity).toBeGreaterThan(wordIn(0.05, 3).opacity);
    expect(wordIn(1, 5).blur).toBeCloseTo(0, 5);
  });
});
