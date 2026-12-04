import { describe, expect, it } from "vitest";
import {
  arcControlPoints,
  arcPoints,
  bezierAt,
  FROM_CARD,
  TO_CARD,
  valueFontSize,
} from "./arc-geometry";
import { flylineState, LAND_AT, segmentOpacity } from "./flyline-motion";
import { towardWhite } from "./tint";

const at = (frame: number) => flylineState(frame / 30);

describe("the flyline", () => {
  it("keeps the recipe's timing: grows from frame 10 and lands on 32", () => {
    expect(LAND_AT).toBe(32);
    expect(at(9).grow).toBe(0);
    expect(at(21).grow).toBeGreaterThan(0.5);
    expect(at(32).grow).toBe(1);
    expect(at(31).growing).toBe(true);
    expect(at(32).growing).toBe(false);
  });

  it("pulses the landing card up in 6 frames and leaves a quarter", () => {
    expect(at(31).pulse).toBe(0);
    expect(at(38).pulse).toBeCloseTo(1);
    expect(at(50).pulse).toBeCloseTo(0.25);
    expect(at(46).ring).toBeCloseTo(1);
  });

  it("surges the glow on the landing frame and settles it", () => {
    expect(at(32).surge).toBe(0);
    expect(at(37).surge).toBeCloseTo(1);
    expect(at(52).surge).toBeCloseTo(0);
  });

  it("holds completely still after frame 50", () => {
    expect(at(55)).toEqual(at(120));
  });

  it("brightens the core toward the head and evens it out once settled", () => {
    expect(segmentOpacity(0, 0)).toBeCloseTo(0.3);
    expect(segmentOpacity(1, 0)).toBeCloseTo(1);
    expect(segmentOpacity(0, 1)).toBeCloseTo(1);
  });
});

describe("the arc", () => {
  it("runs from the first card's side to the second card's top", () => {
    const curve = arcControlPoints();
    expect(bezierAt(curve, 0)).toEqual({
      x: FROM_CARD.x + FROM_CARD.w,
      y: FROM_CARD.y + FROM_CARD.h / 2,
    });
    expect(bezierAt(curve, 1)).toEqual({
      x: TO_CARD.x + TO_CARD.w / 2,
      y: TO_CARD.y,
    });
  });

  it("ends the drawn part exactly on the head", () => {
    const points = arcPoints(0.37);
    expect(points.at(-1)).toEqual(bezierAt(arcControlPoints(), 0.37));
    expect(arcPoints(1)).toHaveLength(101);
  });

  it("keeps both cards inside a 1080 frame with a margin", () => {
    expect(FROM_CARD.x).toBeGreaterThanOrEqual(60);
    expect(TO_CARD.x + TO_CARD.w).toBeLessThanOrEqual(1020);
  });

  it("shrinks long numbers", () => {
    expect(valueFontSize("1.2M")).toBe(92);
    expect(valueFontSize("$12,400,000")).toBeLessThan(60);
  });

  it("mixes the rim colour toward white", () => {
    expect(towardWhite("#808AFF", 0.6)).toBe("#CCD0FF");
  });
});
