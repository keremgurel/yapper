import { describe, expect, it } from "vitest";
import { ringPose, shardPoses, sparkPoses } from "./burst-motion";
import { fitNumberSize } from "./fit-number";
import { cardPose, flash, followers, shake } from "./slam-motion";

describe("the score slam", () => {
  it("hangs big and soft in front of the camera, then lands small and sharp on frame 15", () => {
    const start = cardPose(0);
    expect(start.scale).toBeCloseTo(2.75);
    expect(start.blurPx).toBeCloseTo(10);
    const impact = cardPose(15);
    expect(impact.scale).toBeCloseTo(0.965);
    expect(impact.rotateDeg).toBe(0);
    expect(impact.blurPx).toBe(0);
  });

  it("falls faster and faster", () => {
    const step = (f: number) => cardPose(f).scale - cardPose(f + 1).scale;
    expect(step(13)).toBeGreaterThan(step(10));
  });

  it("squashes on landing and is at rest by the end", () => {
    expect(cardPose(17).squashY).toBeLessThan(0.93);
    const end = cardPose(130);
    expect(end.scale).toBeCloseTo(1, 3);
    expect(end.squashX).toBeCloseTo(1, 3);
    expect(end.opacity).toBe(1);
  });

  it("lands the number at 18, the label at 21, the line at 28", () => {
    expect(followers(18).numberScale).toBeCloseTo(1.16);
    expect(followers(21).labelScale).toBeCloseTo(1.16);
    expect(followers(28).underline).toBe(0);
    expect(followers(60).underline).toBeCloseTo(1);
    expect(followers(60).numberScale).toBeCloseTo(1, 2);
  });

  it("shakes and flashes only in the frames after impact", () => {
    expect(shake(14)).toEqual({ x: 0, y: 0 });
    expect(shake(15).y).toBeCloseTo(18);
    expect(shake(20)).toEqual({ x: 0, y: 0 });
    expect(flash(15)).toBeCloseTo(0.22);
    expect(flash(18)).toBe(0);
  });

  it("spreads the ring to 1500 px over 16 frames and clears the burst by 35", () => {
    expect(ringPose(14)).toBeNull();
    expect(ringPose(15)?.diameter).toBeCloseTo(120);
    expect(ringPose(30)?.diameter).toBeGreaterThan(1400);
    expect(ringPose(31)).toBeNull();
    expect(shardPoses(20, 220, 110)).toHaveLength(14);
    expect(sparkPoses(20)).toHaveLength(16);
    expect(shardPoses(35, 220, 110)).toHaveLength(0);
    expect(sparkPoses(25)).toHaveLength(0);
  });
});

describe("fitNumberSize", () => {
  it("keeps short numbers at full size and shrinks long ones", () => {
    expect(fitNumberSize("300%", 808, 200, 96)).toBe(200);
    expect(fitNumberSize("$12,400", 808, 200, 96)).toBeLessThanOrEqual(200);
    expect(fitNumberSize("$1,234,567.89", 808, 200, 96)).toBeLessThan(140);
    expect(fitNumberSize("WWWWWWWWWWWW", 808, 200, 96)).toBe(96);
  });
});
