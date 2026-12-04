import { describe, expect, it } from "vitest";
import { dividerAt, dividerSpeed, sliderPose } from "./slider-motion";

describe("the before and after slider", () => {
  it("keeps the recipe's stops: 8, pulled to 6.5, flung to 76, settled at 70, scrubbed to 40", () => {
    expect(dividerAt(0)).toBeCloseTo(8);
    expect(dividerAt(13.999)).toBeCloseTo(6.5, 1);
    expect(dividerAt(26)).toBeCloseTo(76);
    expect(dividerAt(40)).toBeCloseTo(70);
    expect(dividerAt(104)).toBeCloseTo(40);
    expect(dividerAt(150)).toBeCloseTo(40);
  });

  it("flings far faster than it scrubs", () => {
    const fling = Math.max(...[15, 16, 17, 18].map(dividerSpeed));
    const scrub = Math.max(...[70, 80, 90].map(dividerSpeed));
    expect(fling / scrub).toBeGreaterThan(3);
  });

  it("stretches the knob at most 18% and lets it rest at the end", () => {
    const stretches = Array.from(
      { length: 150 },
      (_, f) => sliderPose(f / 30).stretch,
    );
    expect(Math.max(...stretches)).toBeLessThanOrEqual(1.18 + 1e-9);
    expect(Math.max(...stretches)).toBeGreaterThan(1.1);
    const end = sliderPose(4.5);
    expect(end.stretch).toBe(1);
    expect(end.blurPx).toBe(0);
    expect(end.press).toBeCloseTo(1);
  });

  it("comes in over the first nine frames", () => {
    expect(sliderPose(0).enter).toBe(0);
    expect(sliderPose(9 / 30).enter).toBeCloseTo(1);
  });
});
