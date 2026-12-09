import { describe, expect, it } from "vitest";
import {
  cardPose,
  gatherAt,
  gatheredAt,
  horizonY,
  PERSPECTIVE,
  slotOffset,
  VANISH,
} from "./cloud-motion";
import { CARD_COUNT, cloudCards, HERO_COUNT } from "./cloud-seed";
import { mixHex } from "./mix-hex";

const cards = cloudCards();

describe("the cloud", () => {
  it("is the same every time and has twelve hero cards", () => {
    expect(cloudCards()).toEqual(cards);
    expect(cards).toHaveLength(CARD_COUNT);
    expect(cards.filter((c) => c.slot >= 0)).toHaveLength(HERO_COUNT);
  });

  it("keeps every hero card in front of the camera until it gathers", () => {
    for (const card of cards.filter((c) => c.slot >= 0)) {
      expect(cardPose(card, gatherAt(6), 6)).not.toBeNull();
    }
  });

  it("flies some cards past the camera before the gathering", () => {
    const passed = cards.filter(
      (c) => c.slot < 0 && cardPose(c, gatherAt(6) - 0.1, 6) === null,
    );
    expect(passed.length).toBeGreaterThan(3);
  });

  it("ends with the hero cards flat at full size in their slots", () => {
    const end = gatheredAt(6) + 0.1;
    const first = cards[0];
    const pose = cardPose(first, end, 6)!;
    expect(pose.scale).toBeCloseTo(1);
    expect(pose.turnX).toBeCloseTo(0);
    expect(pose.x).toBeCloseTo(VANISH.x + slotOffset(0).x);
    expect(
      cards
        .filter((c) => c.slot < 0)
        .every((c) => cardPose(c, end, 6) === null),
    ).toBe(true);
  });

  it("projects nearer cards bigger", () => {
    const near = cardPose({ ...cards[0], z: -200 }, 0.5, 6)!;
    const far = cardPose({ ...cards[0], z: -3000 }, 0.5, 6)!;
    expect(near.scale).toBeGreaterThan(far.scale);
    expect(cardPose({ ...cards[0], z: PERSPECTIVE }, 0.5, 6)).toBeNull();
  });

  it("sinks the horizon as the cards gather", () => {
    expect(horizonY(0.5, 6)).toBeCloseTo(1240);
    expect(horizonY(5.5, 6)).toBeCloseTo(1580);
  });

  it("mixes colours", () => {
    expect(mixHex("#000000", "#FFFFFF", 0.5)).toBe("#808080");
  });
});
