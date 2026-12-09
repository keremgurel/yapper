import { describe, expect, it } from "vitest";
import {
  glitchFrame,
  glitchStarts,
  hash,
  snapScale,
  swapState,
} from "./glitch-motion";

const at = (frame: number) => (frame + 0.5) / 30;

describe("glitch swap timing", () => {
  it("shows nothing before the first glitch", () => {
    expect(swapState(0.1, 3)).toEqual({ word: -1, glitch: null, landedS: -1 });
  });

  it("glitches between each ending and holds clean in between", () => {
    const starts = glitchStarts(3);
    expect(swapState(at(starts[1]), 3).glitch).toMatchObject({
      from: 0,
      to: 1,
      frame: 0,
    });
    expect(swapState(at(starts[1] - 1), 3)).toMatchObject({
      word: 0,
      glitch: null,
    });
    expect(swapState(at(starts[2] + 5), 3).glitch?.final).toBe(true);
  });

  it("lands on the last ending and snaps from a little big to size", () => {
    const state = swapState(3, 3);
    expect(state.word).toBe(2);
    expect(state.glitch).toBeNull();
    expect(snapScale(0)).toBeCloseTo(1.1, 5);
    expect(snapScale(1)).toBeCloseTo(1, 3);
  });

  it("is over in under two seconds for three endings", () => {
    const starts = glitchStarts(3);
    expect((starts[2] + 6) / 30).toBeLessThan(2);
  });
});

describe("glitch frames", () => {
  it("draws the same frame every time", () => {
    const glitch = {
      from: 0,
      to: 1,
      frame: 2,
      length: 4,
      cut: 1,
      final: false,
    };
    expect(glitchFrame(glitch)).toEqual(glitchFrame(glitch));
    expect(hash(1, 2, 3)).toBe(hash(1, 2, 3));
  });

  it("covers the whole word with slices and ends on the new ending", () => {
    for (let frame = 0; frame < 6; frame += 1) {
      const g = glitchFrame({
        from: 1,
        to: 2,
        frame,
        length: 6,
        cut: 2,
        final: true,
      });
      expect(g.slices[0].top).toBe(0);
      expect(g.slices[g.slices.length - 1].bottom).toBe(1);
      for (const s of g.slices)
        expect(Math.abs(s.dx)).toBeLessThanOrEqual(0.33);
    }
    expect(
      glitchFrame({ from: 1, to: 2, frame: 5, length: 6, cut: 2, final: true })
        .showNew,
    ).toBe(true);
  });
});
