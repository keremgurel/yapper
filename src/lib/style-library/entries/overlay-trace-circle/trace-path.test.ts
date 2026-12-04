import { describe, expect, it } from "vitest";
import { handScale, pointAt, runningLength, traceLoop } from "./trace-path";

const box = { cx: 500, cy: 800, width: 400, height: 300 };

describe("the drawn loop", () => {
  it("starts inside and ends outside its box, past where it started", () => {
    expect(handScale(0)).toBeLessThan(1);
    expect(handScale(1.09)).toBeGreaterThan(1.02);
  });

  it("goes clockwise from the upper left for both shapes", () => {
    for (const shape of ["round", "rounded"] as const) {
      const pts = traceLoop(box, shape);
      expect(pts[0][0]).toBeLessThan(box.cx);
      expect(pts[0][1]).toBeLessThan(box.cy);
      expect(pts[10][0]).toBeGreaterThan(pts[0][0]);
    }
  });

  it("stays close to the box", () => {
    for (const [x, y] of traceLoop(box, "rounded")) {
      expect(Math.abs(x - box.cx)).toBeLessThan(box.width * 0.6);
      expect(Math.abs(y - box.cy)).toBeLessThan(box.height * 0.6);
    }
  });

  it("finds points by length along the loop", () => {
    const pts = traceLoop(box, "round");
    const lengths = runningLength(pts);
    expect(pointAt(pts, lengths, 0)).toEqual(pts[0]);
    const end = pointAt(pts, lengths, 1);
    expect(end[0]).toBeCloseTo(pts[pts.length - 1][0]);
  });
});
