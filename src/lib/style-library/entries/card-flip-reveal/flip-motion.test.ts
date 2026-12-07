import { describe, expect, it } from "vitest";
import { fitNumberSize } from "./fit-number";
import {
  angleAt,
  faceLight,
  flipPose,
  landFrame,
  settledFrame,
} from "./flip-motion";
import { parseFlipCards } from "./parse-cards";
import { rowLayout } from "./row-layout";

describe("the flip", () => {
  it("leans back 10 degrees, overshoots to 194 and settles on 180", () => {
    expect(angleAt(0, 0)).toBeCloseTo(0);
    expect(angleAt(26, 0)).toBeCloseTo(-10, 1);
    expect(angleAt(landFrame(0), 0)).toBeCloseTo(194, 1);
    expect(angleAt(landFrame(0) + 40, 0)).toBeCloseTo(180, 0);
  });

  it("staggers cards by 12 frames", () => {
    expect(landFrame(1) - landFrame(0)).toBe(12);
    expect(angleAt(30, 1)).toBeCloseTo(0);
  });

  it("lifts the card most when it is edge on", () => {
    let edgeOn = 0;
    for (let f = 26; f < 42; f += 1) {
      if (Math.abs(angleAt(f, 0) - 90) < Math.abs(angleAt(edgeOn, 0) - 90))
        edgeOn = f;
    }
    expect(flipPose(edgeOn, 0).liftPx).toBeGreaterThan(55);
    expect(flipPose(landFrame(0) + 40, 0).liftPx).toBeLessThan(1);
  });

  it("puts the light band's peak at 90 degrees", () => {
    expect(faceLight(90, true).band).toBe(1);
    expect(faceLight(40, true).band).toBe(0);
    expect(faceLight(0, true).shade).toBe(0);
    expect(faceLight(90, false).shade).toBeCloseTo(0.4);
  });

  it("settles the number from 1.08 to 1", () => {
    expect(flipPose(landFrame(0) - 3, 0).numberScale).toBeCloseTo(1.08);
    expect(flipPose(landFrame(0) + 40, 0).numberScale).toBeCloseTo(1, 2);
  });

  it("has four cards settled by frame 88", () => {
    expect(settledFrame(4)).toBe(88);
  });
});

describe("the row", () => {
  it("keeps four cards inside the margins", () => {
    const row = rowLayout(4);
    expect(row.lefts[0]).toBeGreaterThanOrEqual(60);
    expect(row.lefts[3] + row.cardW).toBeLessThanOrEqual(1020);
  });

  it("centres two narrower cards", () => {
    const row = rowLayout(2);
    expect(row.cardW).toBe(380);
    expect(row.lefts[0] + row.lefts[1] + row.cardW).toBeCloseTo(1080);
  });
});

describe("parseFlipCards", () => {
  it("reads label | result and drops lines without a result", () => {
    expect(parseFlipCards("Hooks | 2.4x\nno result\n\nCaptions|+38%")).toEqual([
      { label: "Hooks", result: "2.4x" },
      { label: "Captions", result: "+38%" },
    ]);
  });

  it("keeps at most four", () => {
    expect(parseFlipCards("a|1\nb|2\nc|3\nd|4\ne|5")).toHaveLength(4);
  });
});

describe("fitNumberSize", () => {
  it("shrinks long results to fit", () => {
    expect(fitNumberSize("3x", 300, 150, 60)).toBe(150);
    expect(fitNumberSize("$12,400", 180, 150, 40)).toBeLessThan(60);
  });
});
