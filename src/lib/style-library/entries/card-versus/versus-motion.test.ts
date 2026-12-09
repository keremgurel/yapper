import { describe, expect, it } from "vitest";
import { sharedTitleSize, titleSize } from "./card-layout";
import {
  badgePose,
  cardPose,
  checkPop,
  FLY_PX,
  flashAt,
  IMPACT_S,
  ringAt,
  verdict,
  VERDICT_S,
} from "./versus-motion";

describe("the versus motion", () => {
  it("starts both cards off the sides and has them touching at impact", () => {
    expect(cardPose(0).inward).toBeCloseTo(-FLY_PX);
    expect(cardPose(IMPACT_S - 0.001).inward).toBeGreaterThan(15);
    expect(cardPose(IMPACT_S).inward).toBeCloseTo(20);
  });

  it("speeds up into the collision", () => {
    const step = (t: number) => cardPose(t + 0.03).inward - cardPose(t).inward;
    expect(step(0.34)).toBeGreaterThan(step(0.1));
  });

  it("bounces back past its spot after impact, then rests", () => {
    const apart = Math.min(
      ...Array.from(
        { length: 20 },
        (_, i) => cardPose(IMPACT_S + i * 0.02).inward,
      ),
    );
    expect(apart).toBeLessThan(-10);
    const rest = cardPose(IMPACT_S + 1.2);
    expect(Math.abs(rest.inward)).toBeLessThan(0.5);
    expect(rest.squashX).toBeCloseTo(1, 3);
    expect(rest.shakeY).toBe(0);
  });

  it("squashes on impact", () => {
    expect(cardPose(IMPACT_S).squashX).toBeLessThan(0.95);
    expect(cardPose(IMPACT_S).squashY).toBeGreaterThan(1.03);
  });

  it("punches the badge in big and settles it at full size", () => {
    expect(badgePose(IMPACT_S - 0.06).scale).toBeCloseTo(2.4);
    expect(badgePose(IMPACT_S + 1).scale).toBeCloseTo(1, 2);
    expect(Math.abs(badgePose(IMPACT_S + 1).rotateDeg)).toBeLessThan(0.2);
  });

  it("flashes and rings only after impact", () => {
    expect(flashAt(IMPACT_S - 0.01)).toBe(0);
    expect(flashAt(IMPACT_S)).toBe(1);
    expect(ringAt(IMPACT_S - 0.01)).toBeNull();
    expect(ringAt(IMPACT_S + 0.25)!.diameter).toBeGreaterThan(500);
    expect(ringAt(IMPACT_S + 0.6)).toBeNull();
  });

  it("grows the winner, shrinks the loser and pops the check", () => {
    expect(verdict(VERDICT_S - 0.01, true).amount).toBe(0);
    expect(verdict(VERDICT_S + 2, true).scale).toBeCloseTo(1.05, 2);
    expect(verdict(VERDICT_S + 2, false).scale).toBeCloseTo(0.94, 2);
    expect(checkPop(VERDICT_S).scale).toBe(0);
    expect(checkPop(VERDICT_S + 2).scale).toBeCloseTo(1, 2);
  });
});

describe("title sizes", () => {
  it("sets titles big, wrapping rather than shrinking, and shares the smaller size", () => {
    expect(titleSize("Rent")).toBe(70);
    expect(titleSize("Stock picking")).toBe(70);
    expect(titleSize("Dollar-cost-averaging")).toBeLessThan(70);
    expect(sharedTitleSize("Rent", "Dollar-cost-averaging")).toBe(
      Math.round(titleSize("Dollar-cost-averaging")),
    );
  });

  it("never goes under 44 px", () => {
    expect(titleSize("Supercalifragilistic")).toBeGreaterThanOrEqual(44);
  });
});
