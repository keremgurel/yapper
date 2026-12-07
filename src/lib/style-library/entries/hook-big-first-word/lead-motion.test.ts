import { describe, expect, it } from "vitest";
import {
  INITIAL_SCALE,
  lift,
  lineBlur,
  lineScale,
  slideLeft,
  wordPush,
} from "./lead-motion";

const f = (frame: number) => frame / 30;

describe("lead word motion", () => {
  it("starts at 2.3, peaks 6% higher at frame 12 and lands at 1 by frame 24", () => {
    expect(lineScale(0)).toBeCloseTo(INITIAL_SCALE, 5);
    expect(lineScale(f(12))).toBeCloseTo(INITIAL_SCALE * 1.06, 3);
    expect(lineScale(f(24))).toBeCloseTo(1, 5);
    expect(lineScale(f(60))).toBeCloseTo(1, 5);
  });

  it("slides into place by frame 36, still moving after the shrink ends", () => {
    expect(slideLeft(f(12))).toBeCloseTo(1, 5);
    expect(slideLeft(f(24))).toBeGreaterThan(0);
    expect(slideLeft(f(36))).toBeCloseTo(0, 5);
  });

  it("pushes the second word in from frame 18 and the third four frames later", () => {
    expect(wordPush(f(18), 1).opacity).toBeCloseTo(0, 5);
    expect(wordPush(f(20), 1).opacity).toBeCloseTo(1, 5);
    expect(wordPush(f(18), 1).offsetEm).toBeCloseTo(0.5, 5);
    expect(wordPush(f(30), 1).offsetEm).toBeCloseTo(0, 5);
    expect(wordPush(f(21), 2).opacity).toBeCloseTo(0, 5);
    expect(wordPush(f(24), 2).opacity).toBeCloseTo(1, 5);
  });

  it("lifts from frame 32 to 46 and is sharp once settled", () => {
    expect(lift(f(32))).toBeCloseTo(0, 5);
    expect(lift(f(46))).toBeCloseTo(1, 5);
    expect(lineBlur(f(50))).toBeCloseTo(0, 5);
    expect(lineBlur(f(18))).toBeGreaterThan(0);
  });
});
