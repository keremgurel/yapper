import { describe, expect, it } from "vitest";
import {
  chipPop,
  glowAt,
  PASSES,
  platePose,
  sheenAt,
  sheenOnPlate,
  wordProgress,
} from "./sheen-motion";

describe("the sheen sweep motion", () => {
  it("lands the plate big and soft, then sharp at full size", () => {
    expect(platePose(0).scale).toBeCloseTo(1.22);
    expect(platePose(0).blur).toBeCloseTo(16);
    const settled = platePose(1.5);
    expect(settled.scale).toBeCloseTo(1, 2);
    expect(settled.blur).toBeCloseTo(0);
    expect(settled.opacity).toBe(1);
  });

  it("brings the words in one after another", () => {
    expect(wordProgress(0.2, 0, 5)).toBeGreaterThan(wordProgress(0.2, 4, 5));
    expect(wordProgress(1.2, 4, 5)).toBeCloseTo(1);
  });

  it("pops the chip past full size before it settles", () => {
    expect(chipPop(0.3).opacity).toBe(0);
    const peak = Math.max(
      ...Array.from({ length: 20 }, (_, i) => chipPop(0.42 + i * 0.02).scale),
    );
    expect(peak).toBeGreaterThan(1.02);
    expect(chipPop(1.6).scale).toBeCloseTo(1, 2);
  });

  it("crosses the plate twice, left to right, and is gone between passes", () => {
    for (const pass of PASSES) {
      expect(sheenAt(pass.at)).toBeCloseTo(-0.45);
      expect(sheenAt(pass.at + pass.length * 0.999)).toBeCloseTo(1.45, 1);
      expect(sheenAt(pass.at + pass.length * 0.6)!).toBeGreaterThan(
        sheenAt(pass.at + pass.length * 0.3)!,
      );
    }
    expect(sheenAt(0.5)).toBeNull();
    expect(sheenAt(2.0)).toBeNull();
    expect(sheenAt(3.5)).toBeNull();
  });

  it("only lights the text while the light is over the plate", () => {
    expect(sheenOnPlate(null)).toBe(0);
    expect(sheenOnPlate(0.5)).toBe(1);
    expect(sheenOnPlate(1.45)).toBe(0);
  });

  it("breathes the glow after landing and lifts it under the light", () => {
    expect(glowAt(0)).toBe(0);
    const resting = [3, 3.4, 3.8, 4.2].map(glowAt);
    expect(Math.max(...resting) - Math.min(...resting)).toBeGreaterThan(0.1);
    expect(glowAt(PASSES[0].at + PASSES[0].length / 2)).toBeGreaterThan(
      glowAt(1.9),
    );
  });
});
