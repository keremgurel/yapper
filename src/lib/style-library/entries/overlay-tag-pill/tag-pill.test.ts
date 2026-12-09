import { describe, expect, it } from "vitest";
import {
  chipWidth,
  parseTags,
  restingSpots,
  textWidth,
  typingSpot,
} from "./tag-layout";
import {
  caretOn,
  chipForm,
  dealAtS,
  dealPose,
  glide,
  growAtS,
  typedCount,
  typingEndS,
} from "./tag-motion";

describe("parseTags", () => {
  it("takes up to three trimmed lines and skips blanks", () => {
    expect(
      parseTags(" #deepwork \n\nPhone off\n90 minute blocks\nextra"),
    ).toEqual(["#deepwork", "Phone off", "90 minute blocks"]);
    expect(parseTags("")).toEqual([]);
  });
});

describe("restingSpots", () => {
  it("puts two short chips side by side and a long one under them", () => {
    const spots = restingSpots(["#deepwork", "Phone off", "90 minute blocks"]);
    expect(spots[0].y).toBe(spots[1].y);
    expect(spots[2].y).toBeGreaterThan(spots[0].y);
    expect(spots[1].textLeft).toBeGreaterThan(spots[0].textLeft);
  });

  it("keeps every row inside the frame and centred on the centre line", () => {
    const tags = ["#morningroutine", "Cold showers", "No snooze"];
    const spots = restingSpots(tags);
    spots.forEach((spot, i) => {
      expect(spot.textLeft - 40).toBeGreaterThan(0);
      expect(spot.textLeft + textWidth(tags[i])).toBeLessThan(1080);
    });
    const ys = spots.map((s) => s.y);
    expect(Math.min(...ys) + Math.max(...ys)).toBeCloseTo(0);
  });

  it("estimates chips wider than their words", () => {
    expect(chipWidth("Phone off")).toBeGreaterThan(textWidth("Phone off"));
    expect(typingSpot("#deepwork").y).toBe(0);
  });
});

describe("the tag motion", () => {
  it("types the first tag, then waits a beat before the chip forms", () => {
    expect(typedCount(0.1, 9)).toBe(0);
    expect(typedCount(typingEndS(9), 9)).toBe(9);
    expect(growAtS(9)).toBeGreaterThan(typingEndS(9));
    expect(chipForm(growAtS(9) - 0.01, 9).grow).toBe(0);
  });

  it("shows the caret while typing and drops it when the chip forms", () => {
    expect(caretOn(0.3, 9)).toBe(1);
    expect(caretOn(growAtS(9) + 0.01, 9)).toBe(0);
  });

  it("bounces past full size as the chip forms and settles", () => {
    const at = growAtS(9);
    const peak = Math.max(
      ...Array.from({ length: 30 }, (_, i) => chipForm(at + i * 0.02, 9).scale),
    );
    expect(peak).toBeGreaterThan(1.02);
    expect(chipForm(at + 2, 9).scale).toBeCloseTo(1, 2);
    expect(chipForm(at + 2, 9).grow).toBeCloseTo(1);
  });

  it("deals the other chips in after the first, and they land flat", () => {
    expect(dealAtS(9, 2)).toBeGreaterThan(dealAtS(9, 1));
    expect(dealPose(dealAtS(9, 1) - 0.01, 9, 1).opacity).toBe(0);
    const rest = dealPose(dealAtS(9, 2) + 2, 9, 2);
    expect(rest.dx).toBeCloseTo(0, 0);
    expect(rest.rotateDeg).toBeCloseTo(0, 1);
    expect(rest.blur).toBeCloseTo(0);
    expect(glide(dealAtS(9, 1) + 2, 9)).toBeCloseTo(1, 2);
  });
});
