import { describe, expect, it } from "vitest";
import {
  driftX,
  LINE_START_S,
  lineIn,
  repeatX,
  START_SCALE,
  wordBlur,
  wordOpacity,
  wordScale,
} from "./mask-motion";

describe("word mask motion", () => {
  it("starts a little too big and soft, and lands at size", () => {
    expect(wordScale(0)).toBeCloseTo(START_SCALE, 5);
    expect(wordBlur(0)).toBeGreaterThan(10);
    expect(wordScale(2)).toBeCloseTo(1, 5);
    expect(wordBlur(2)).toBe(0);
    expect(wordOpacity(2)).toBe(1);
  });

  it("keeps the gradient moving, wrapped inside one repeat", () => {
    expect(driftX(1)).toBeGreaterThan(driftX(0.5));
    for (const t of [0, 1.3, 4, 9.7]) {
      expect(driftX(t)).toBeGreaterThanOrEqual(0);
      expect(driftX(t)).toBeLessThan(repeatX());
    }
  });

  it("repeats a little further on the horizontal than along the slanted gradient", () => {
    expect(repeatX()).toBeGreaterThan(1100);
  });

  it("sets the line under the word only once the word has mostly landed", () => {
    expect(lineIn(LINE_START_S)).toBe(0);
    expect(wordScale(LINE_START_S)).toBeLessThan(1.02);
    expect(lineIn(LINE_START_S + 1)).toBe(1);
  });
});
