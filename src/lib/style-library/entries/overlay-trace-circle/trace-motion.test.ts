import { describe, expect, it } from "vitest";
import { flashInk } from "./flash-ink";
import { labelPlace } from "./label-place";
import {
  closeFlash,
  holdPush,
  labelIn,
  markIn,
  penOpacity,
  traceProgress,
} from "./trace-motion";

const f = (frame: number) => frame / 30;

describe("the trace timing", () => {
  it("draws one lap from frame 10 to 50", () => {
    expect(traceProgress(f(10))).toBe(0);
    expect(traceProgress(f(30))).toBeCloseTo(0.5);
    expect(traceProgress(f(50))).toBe(1);
  });

  it("flashes at 50 to 52 and settles by 58", () => {
    expect(closeFlash(f(49))).toBe(0);
    expect(closeFlash(f(52))).toBeCloseTo(1);
    expect(closeFlash(f(58))).toBeCloseTo(0);
  });

  it("grows the crop marks 2 frames apart", () => {
    expect(markIn(f(2), 1)).toBe(0);
    expect(markIn(f(12), 0)).toBeCloseTo(1);
  });

  it("shows the pen only while it moves", () => {
    expect(penOpacity(0)).toBe(0);
    expect(penOpacity(0.5)).toBe(1);
    expect(penOpacity(1)).toBe(0);
  });

  it("brings the label in after the close and pushes 0.9%", () => {
    expect(labelIn(f(50))).toBe(0);
    expect(labelIn(f(64))).toBeCloseTo(1);
    expect(holdPush(f(132))).toBeCloseTo(1.009);
  });
});

describe("the close and the label", () => {
  it("pushes the ink toward white", () => {
    expect(flashInk("#000000", 0)).toBe("#000000");
    expect(flashInk("#000000", 1)).toBe("#666666");
  });

  it("puts the label above the loop, or below near the top", () => {
    const box = { cx: 540, cy: 900, width: 300, height: 300 };
    expect(labelPlace(box, "this one").below).toBe(false);
    expect(labelPlace({ ...box, cy: 200 }, "this one").below).toBe(true);
  });

  it("keeps the label inside the side margins", () => {
    const place = labelPlace(
      { cx: 1060, cy: 900, width: 200, height: 200 },
      "this one",
    );
    expect(place.centerX).toBeLessThan(1000);
  });
});
