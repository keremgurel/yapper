import { describe, expect, it } from "vitest";
import {
  beatAt,
  FIRST_BEAT_S,
  hitGlow,
  MIN_BEAT_S,
  planBeats,
  rowLook,
  rowVelocity,
  squash,
} from "./beat-clock";

const f = (frame: number) => frame / 30;

describe("beat clock", () => {
  const plan = planBeats(5, 0.6, 140 / 30);

  it("keeps the recipe's 18 frame beat when there is room", () => {
    expect(plan.beats).toBe(4);
    expect(plan.beatS).toBeCloseTo(0.6);
    expect(plan.jumpS).toBeCloseTo(0.2);
  });

  it("rests before the first beat, then lands each jump in 6 frames", () => {
    expect(beatAt(f(29), plan)).toMatchObject({ beat: 0, step: 0 });
    expect(beatAt(f(30), plan)).toMatchObject({ beat: 1, step: 0 });
    expect(beatAt(f(36), plan).step).toBeCloseTo(1);
    expect(beatAt(f(47), plan).step).toBeCloseTo(1);
    expect(beatAt(f(48), plan).beat).toBe(2);
  });

  it("stops on the last word", () => {
    const end = beatAt(f(139), plan);
    expect(end.beat).toBe(4);
    expect(end.step).toBeCloseTo(4);
  });

  it("jumps rather than slides: half the move is done in the first frame and a half", () => {
    expect(beatAt(FIRST_BEAT_S + f(1.5), plan).step).toBeGreaterThan(0.5);
    expect(rowVelocity(f(40), plan)).toBe(0);
    expect(rowVelocity(f(31), plan)).toBeGreaterThan(0);
  });

  it("shortens beats on a short clip but never under 12 frames", () => {
    expect(planBeats(7, 0.6, 3).beatS).toBeCloseTo(MIN_BEAT_S);
    expect(planBeats(4, 0.6, 3).beatS).toBeLessThan(0.6);
  });

  it("squashes and flares at the hit and settles by the end of the jump", () => {
    const hit = beatAt(f(30), plan);
    expect(squash(hit).sy).toBeCloseTo(1.14);
    expect(squash(hit).sx).toBeCloseTo(0.97);
    expect(hitGlow(hit)).toBeCloseTo(1);
    const settled = beatAt(f(40), plan);
    expect(squash(settled)).toEqual({ sx: 1, sy: 1 });
    expect(hitGlow(settled)).toBeLessThan(0.05);
  });

  it("dims waiting words by distance and clears the rows above a lead line", () => {
    expect(rowLook(1, false).opacity).toBeCloseTo(0.42);
    expect(rowLook(2, false).opacity).toBeCloseTo(0.27);
    expect(rowLook(0, false).opacity).toBe(0);
    expect(rowLook(-1, false).opacity).toBeCloseTo(0.42);
    expect(rowLook(-1, true).opacity).toBe(0);
    expect(rowLook(-0.5, true).opacity).toBe(0);
  });
});
