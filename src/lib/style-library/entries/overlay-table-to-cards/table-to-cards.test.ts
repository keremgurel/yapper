import { describe, expect, it } from "vitest";
import { cardPose } from "./card-pose";
import {
  cardSpot,
  cardWidth,
  CARD_H,
  INNER_W,
  INNER_X,
  panelHeight,
} from "./checklist-layout";
import { checklistTimeline, pinnedCount } from "./checklist-timeline";
import { flightAt } from "./flight";
import { inkOn, mixColor } from "./paint";
import { parseRows } from "./parse-rows";

describe("the checklist timeline", () => {
  it("keeps the recipe's frames for three rows: ticks 14, 24, 34, lifts 56, 62, 68", () => {
    const t = checklistTimeline(3);
    expect(t.tickAt).toEqual([14, 24, 34]);
    expect(t.liftAt).toEqual([56, 62, 68]);
    expect(t.flyAt).toEqual([60, 66, 72]);
  });

  it("counts the cards as they are pinned", () => {
    const t = checklistTimeline(4);
    expect(pinnedCount(0, t)).toBe(0);
    expect(pinnedCount(t.settledAt, t)).toBe(4);
  });
});

describe("the flight", () => {
  it("starts at the row and ends on the card's spot", () => {
    const t = checklistTimeline(4);
    const start = flightAt(t.flyAt[1], 1, 4, t.flyAt[1]);
    expect(start.w).toBeCloseTo(INNER_W);
    expect(start.cx).toBeCloseTo(INNER_X + INNER_W / 2);
    const end = flightAt(t.flyAt[1] + 120, 1, 4, t.flyAt[1]);
    const spot = cardSpot(1, 4);
    expect(end.cx).toBeCloseTo(spot.x + cardWidth(4) / 2, 0);
    expect(end.cy).toBeCloseTo(spot.y + CARD_H / 2, 0);
    expect(end.rotateDeg).toBeCloseTo(1.8, 1);
  });

  it("rises above both ends on the way", () => {
    const t = checklistTimeline(3);
    const end = flightAt(t.flyAt[2] + 120, 2, 3, t.flyAt[2]);
    const lowest = Math.min(
      ...Array.from(
        { length: 40 },
        (_, f) => flightAt(t.flyAt[2] + f, 2, 3, t.flyAt[2]).cy,
      ),
    );
    expect(lowest).toBeLessThan(end.cy - 20);
  });

  it("never shows the row face and the card face together", () => {
    const t = checklistTimeline(5);
    for (let f = t.liftAt[0]; f < t.settledAt; f += 0.5) {
      const pose = cardPose(f, 0, 5, t);
      if (pose) expect(Math.min(pose.rowOpacity, pose.cardOpacity)).toBe(0);
    }
  });

  it("keeps five cards inside the frame and under the chin at the default height", () => {
    const right = cardSpot(4, 5).x + cardWidth(5);
    expect(right).toBeLessThanOrEqual(1080 - 60);
    expect(1076 + panelHeight(5)).toBeLessThanOrEqual(1920 - 60);
  });
});

describe("parseRows and paint", () => {
  it("reads one row per line with an optional tag and keeps five", () => {
    expect(parseRows("Film | Tue\n\n  Cut  \n| x")).toEqual([
      { title: "Film", tag: "Tue" },
      { title: "Cut", tag: "" },
    ]);
    expect(parseRows("a\nb\nc\nd\ne\nf")).toHaveLength(5);
  });

  it("picks readable ink and mixes hex colours", () => {
    expect(inkOn("#FBF6EE")).toBe("#15171D");
    expect(inkOn("#15171D")).toBe("#FFFFFF");
    expect(mixColor("#000000", "#FFFFFF", 0.5)).toBe("#808080");
  });
});
