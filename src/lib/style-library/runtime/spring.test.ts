import { describe, expect, it } from "vitest";
import { springAt } from "./spring";

describe("springAt", () => {
  it("starts at rest and settles at 1", () => {
    const config = { damping: 13, stiffness: 150 };
    expect(springAt(0, config)).toBe(0);
    expect(springAt(-1, config)).toBe(0);
    expect(springAt(3, config)).toBeCloseTo(1, 4);
  });

  it("overshoots once when lightly damped", () => {
    const config = { damping: 13, stiffness: 150 };
    const peak = Math.max(
      ...Array.from({ length: 60 }, (_, f) => springAt(f / 30, config)),
    );
    expect(peak).toBeGreaterThan(1.05);
    expect(peak).toBeLessThan(1.3);
  });

  it("never passes 1 when damped past critical", () => {
    const config = { damping: 20, stiffness: 95 };
    for (let f = 0; f < 90; f += 1) {
      expect(springAt(f / 30, config)).toBeLessThanOrEqual(1 + 1e-9);
    }
    expect(springAt(2, config)).toBeCloseTo(1, 2);
  });

  it("handles a critically damped spring", () => {
    const config = { damping: 20, stiffness: 100 };
    expect(springAt(1, config)).toBeGreaterThan(0.99);
  });
});
