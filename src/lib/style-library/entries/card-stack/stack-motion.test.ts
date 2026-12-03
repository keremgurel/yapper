import { describe, expect, it } from "vitest";
import { parseCards } from "./parse-cards";
import { cardPose, stackTimeline } from "./stack-motion";

describe("the card stack", () => {
  it("keeps the recipe's timing for nine cards: last card at 42, fan at 68", () => {
    const timeline = stackTimeline(9);
    expect(timeline.starts[0]).toBe(2);
    expect(timeline.starts[8]).toBeCloseTo(42);
    expect(timeline.fanAt).toBeCloseTo(68);
  });

  it("deals faster and faster", () => {
    const { starts } = stackTimeline(5);
    const gaps = starts.slice(1).map((s, i) => s - starts[i]);
    for (let i = 1; i < gaps.length; i += 1) {
      expect(gaps[i]).toBeLessThan(gaps[i - 1]);
    }
  });

  it("starts each card below the frame and hides it until dealt", () => {
    const pose = cardPose(0, 2, 5, 2);
    expect(pose.visible).toBe(false);
    expect(
      cardPose(stackTimeline(5).starts[2] / 30, 2, 5, 2).y,
    ).toBeGreaterThan(800);
  });

  it("ends in a symmetric fan with the picked card lifted", () => {
    const end = 6;
    const left = cardPose(end, 0, 5, 2);
    const middle = cardPose(end, 2, 5, 2);
    const right = cardPose(end, 4, 5, 2);
    expect(left.rotateDeg).toBeCloseTo(-13, 0);
    expect(right.rotateDeg).toBeCloseTo(13, 0);
    expect(left.x).toBeCloseTo(-right.x, 0);
    expect(middle.y).toBeCloseTo(-72, 0);
    expect(middle.ring).toBeCloseTo(1);
  });

  it("keeps seven cards inside the frame", () => {
    const outer = cardPose(6, 6, 7, 3);
    expect(outer.x).toBeLessThanOrEqual(270);
  });
});

describe("parseCards", () => {
  it("reads one card per line with an optional detail", () => {
    expect(parseCards("Notion | scripts\n\n  Descript  \n|nothing")).toEqual([
      { title: "Notion", detail: "scripts" },
      { title: "Descript", detail: "" },
    ]);
  });

  it("keeps at most seven", () => {
    expect(parseCards("a\nb\nc\nd\ne\nf\ng\nh\ni")).toHaveLength(7);
  });
});
