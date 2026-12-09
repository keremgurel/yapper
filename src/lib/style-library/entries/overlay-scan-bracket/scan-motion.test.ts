import { describe, expect, it } from "vitest";
import { fitSize, MAX_SIZE, MIN_SIZE } from "./fit";
import {
  bracketPose,
  FLY_PX,
  LOCK_S,
  lockFlash,
  resolvedTo,
  scanAt,
  TAG_AT_S,
  tagPop,
  textArrive,
} from "./scan-motion";

describe("the scan bracket motion", () => {
  it("starts the brackets wide and locks them on the corners at 0.46 s", () => {
    expect(bracketPose(0).out).toBeCloseTo(FLY_PX);
    expect(bracketPose(0).opacity).toBe(0);
    expect(bracketPose(LOCK_S).out).toBeCloseTo(0);
    expect(bracketPose(LOCK_S).blur).toBe(0);
  });

  it("speeds up into the lock", () => {
    const step = (t: number) => bracketPose(t).out - bracketPose(t + 0.03).out;
    expect(step(0.4)).toBeGreaterThan(step(0.15));
  });

  it("snaps past the corner and back, then only breathes a few pixels", () => {
    const inward = Math.min(
      ...Array.from(
        { length: 12 },
        (_, i) => bracketPose(LOCK_S + i * 0.01).out,
      ),
    );
    expect(inward).toBeLessThan(-8);
    for (const t of [2, 2.5, 3, 3.5]) {
      expect(Math.abs(bracketPose(t).out)).toBeLessThanOrEqual(4.01);
    }
  });

  it("flashes only on the lock", () => {
    expect(lockFlash(LOCK_S - 0.01)).toBe(0);
    expect(lockFlash(LOCK_S)).toBe(1);
    expect(lockFlash(LOCK_S + 0.5)).toBeLessThan(0.02);
  });

  it("scans once top to bottom and leaves the phrase sharp", () => {
    expect(scanAt(0.5)).toBeNull();
    expect(scanAt(0.8)!).toBeLessThan(scanAt(1.0)!);
    expect(scanAt(2)).toBeNull();
    expect(resolvedTo(0.3)).toBeLessThan(0);
    expect(resolvedTo(2)).toBeGreaterThan(1);
  });

  it("brings the phrase in before the lock and the tag after the scan", () => {
    expect(textArrive(LOCK_S).opacity).toBeGreaterThan(0.9);
    expect(tagPop(TAG_AT_S - 0.01).opacity).toBe(0);
    expect(tagPop(TAG_AT_S + 1).scale).toBeCloseTo(1, 2);
  });
});

describe("fitSize", () => {
  it("sets short numbers at the largest size and long phrases smaller", () => {
    expect(fitSize("$4,200")).toBe(MAX_SIZE);
    expect(fitSize("3x more reach")).toBeLessThan(MAX_SIZE);
    expect(fitSize("3x more reach")).toBeGreaterThan(100);
    expect(fitSize("WWWWWWWWWWWWWWWWWWWWWW")).toBe(MIN_SIZE);
  });
});
