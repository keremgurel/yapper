import { describe, expect, it } from "vitest";
import {
  blindsTimeline,
  CLOSE_AT,
  faceLight,
  faceVisible,
  FPS,
  slatAngle,
  WAVE_SPAN,
} from "./blinds-motion";

const visibleAt = (f: number, count: number, durationS: number) => {
  const t = blindsTimeline(count, durationS);
  return Array.from({ length: count }, (_, i) =>
    faceVisible(slatAngle(f, i, t)),
  );
};

describe("the blinds wave", () => {
  it("spreads the starts over the recipe's 28 frames, faster later", () => {
    const { closeStarts } = blindsTimeline(12, 3.6);
    expect(closeStarts[0]).toBe(CLOSE_AT);
    expect(closeStarts[11]).toBeCloseTo(CLOSE_AT + WAVE_SPAN);
    const gaps = closeStarts.slice(1).map((s, i) => s - closeStarts[i]);
    expect(gaps[gaps.length - 1]).toBeLessThan(gaps[0]);
  });

  it("is clear at the start and at the end", () => {
    expect(visibleAt(0, 12, 3.6).some(Boolean)).toBe(false);
    expect(visibleAt(3.6 * FPS, 12, 3.6).some(Boolean)).toBe(false);
  });

  it("is fully closed in the middle", () => {
    expect(visibleAt(1.8 * FPS, 12, 3.6).every(Boolean)).toBe(true);
    expect(visibleAt(1.8 * FPS, 16, 3.6).every(Boolean)).toBe(true);
  });

  it("settles flat with a small overshoot", () => {
    const t = blindsTimeline(12, 3.6);
    const peak = Math.max(
      ...Array.from({ length: 30 }, (_, k) => slatAngle(CLOSE_AT + k, 0, t)),
    );
    expect(peak).toBeGreaterThan(180);
    expect(peak).toBeLessThan(195);
    expect(slatAngle(t.openStarts[0] - 1, 0, t)).toBeCloseTo(180, 0);
  });

  it("still closes and opens every slat on a short block", () => {
    const t = blindsTimeline(12, 1.4);
    t.openStarts.forEach((open, i) => {
      expect(open - t.closeStarts[i]).toBeGreaterThanOrEqual(14);
    });
    expect(visibleAt(1.4 * FPS, 12, 1.4).some(Boolean)).toBe(false);
  });

  it("lights a flat slat evenly and darkens a turned one", () => {
    expect(faceLight(0).shade).toBe(0);
    expect(faceLight(80).shade).toBeGreaterThan(0.45);
    expect(faceLight(35).glint).toBeGreaterThan(0.1);
  });
});
