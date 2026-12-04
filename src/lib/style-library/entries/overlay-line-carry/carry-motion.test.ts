import { describe, expect, it } from "vitest";
import {
  BAR,
  CARD,
  FRAME,
  FRAMES,
  PAN_PX,
  TIP_X,
  TOTAL,
  cameraAt,
  drawnAt,
  penAt,
  penOpacity,
  percentAt,
} from "./carry-motion";

describe("the line carry", () => {
  it("fills the bar by frame 40 and holds it full until 46", () => {
    expect(percentAt(4)).toBe(0);
    expect(percentAt(40)).toBeCloseTo(100);
    expect(drawnAt(45)).toBeCloseTo(BAR.length);
  });

  it("runs the line out of the card before the camera moves", () => {
    const [x] = penAt(drawnAt(FRAMES.panStart));
    expect(x).toBeGreaterThan(CARD.x + CARD.width);
    expect(x).toBeCloseTo(TIP_X);
    expect(cameraAt(FRAMES.panStart)).toBe(0);
  });

  it("keeps the pen pinned on screen while the camera pans along the line", () => {
    for (const f of [60, 70, 80, 85]) {
      const [x, y] = penAt(drawnAt(f));
      expect(y).toBe(0);
      expect(x - cameraAt(f)).toBeCloseTo(TIP_X);
    }
  });

  it("moves the camera one whole view and closes the frame at 136", () => {
    expect(cameraAt(FRAMES.panEnd)).toBeCloseTo(PAN_PX);
    expect(drawnAt(FRAMES.closed)).toBeCloseTo(TOTAL);
    const [x, y] = penAt(TOTAL);
    expect(x).toBe(FRAME.x0);
    expect(y).toBe(0);
  });

  it("keeps the frame inside the second view", () => {
    expect(FRAME.x0 - PAN_PX).toBeGreaterThanOrEqual(60);
    expect(FRAME.x0 + FRAME.width - PAN_PX).toBeLessThanOrEqual(1080 - 60);
  });

  it("starts and ends each hand-over at rest", () => {
    const speed = (f: number) => drawnAt(f + 0.05) - drawnAt(f - 0.05);
    expect(Math.abs(speed(FRAMES.outStart + 0.06))).toBeLessThan(1);
    expect(Math.abs(speed(FRAMES.panStart + 0.06))).toBeLessThan(1);
  });

  it("lets the pen head go once the frame is closed", () => {
    expect(penOpacity(FRAMES.closed)).toBe(1);
    expect(penOpacity(FRAMES.closed + 6)).toBe(0);
  });
});
