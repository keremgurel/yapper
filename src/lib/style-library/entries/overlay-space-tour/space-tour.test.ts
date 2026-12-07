import { describe, expect, it } from "vitest";
import { cameraAt, focusOf, skimTilt } from "./camera";
import { parseCards } from "./parse-cards";
import {
  CARD_H,
  CARD_W,
  overviewBounds,
  overviewBox,
  overviewPose,
  STATIONS,
} from "./poses";
import { hoverPart } from "./reveal";
import { cardCorners, project } from "./space-math";
import { naturalFrames, timelineFor } from "./timeline";

const stopsFor = (count: number, withLine = true) => {
  const poses = STATIONS.slice(0, count);
  return [...poses, overviewPose(poses, overviewBox(withLine))];
};

describe("the space tour timeline", () => {
  it("keeps the recipe's table for three cards", () => {
    const t = timelineFor(3, 225);
    expect(t.flights).toEqual([
      [36, 64],
      [96, 128],
      [158, 190],
    ]);
    expect(t.arrive).toEqual([0, 64, 128, 190]);
    expect(t.total).toBe(225);
  });

  it("gives a longer block to the holds, never the flights", () => {
    const t = timelineFor(3, 300);
    expect(t.total).toBeCloseTo(300);
    t.flights.forEach(([a, b], i) => expect(b - a).toBe([28, 32, 32][i]));
  });

  it("grows with more cards", () => {
    expect(naturalFrames(5)).toBeGreaterThan(naturalFrames(3));
  });
});

describe("the camera", () => {
  it("lands square on each card: the card fills the frame with 90 px margins", () => {
    const stops = stopsFor(4);
    const t = timelineFor(4, naturalFrames(4));
    for (let i = 0; i < 4; i += 1) {
      const settled = t.arrive[i] + 4;
      const { cam } = cameraAt(settled, stops, t, false);
      const corners = cardCorners(STATIONS[i], CARD_W, CARD_H).map((c) =>
        project({ ...cam, s: 1 }, c),
      );
      expect(corners[0].x).toBeCloseTo(-CARD_W / 2, 0);
      expect(corners[0].y).toBeCloseTo(-CARD_H / 2, 0);
      expect(corners[2].x).toBeCloseTo(CARD_W / 2, 0);
    }
  });

  it("pulls back mid-flight and brings each card into focus in turn", () => {
    const stops = stopsFor(3);
    const t = timelineFor(3, 225);
    expect(cameraAt(50, stops, t, false).cam.s).toBeGreaterThan(1.2);
    const { flown } = cameraAt(64, stops, t, false);
    expect(focusOf(flown, 1)).toBeCloseTo(1);
    expect(focusOf(flown, 0)).toBe(0);
  });

  it("only leans back when skimming, and is face on once landed", () => {
    const t = timelineFor(3, 225);
    expect(skimTilt(0, t)).toBeGreaterThan(50);
    expect(skimTilt(64 + 30, t)).toBeLessThan(1);
    expect(cameraAt(0, stopsFor(3), t, false).tiltDeg).toBe(0);
  });
});

describe("the overview", () => {
  for (const count of [3, 4, 5]) {
    it(`fits ${count} cards inside the frame above the closing line`, () => {
      const stops = stopsFor(count);
      const box = overviewBox(true);
      const b = overviewBounds(stops[count], STATIONS.slice(0, count));
      expect(b.left).toBeGreaterThanOrEqual(-box.halfWidth - 1);
      expect(b.right).toBeLessThanOrEqual(box.halfWidth + 1);
      expect(b.top).toBeGreaterThanOrEqual(box.top - 1);
      expect(b.bottom).toBeLessThanOrEqual(box.bottom + 1);
    });
  }
});

describe("skimmed words", () => {
  it("hang 150 px up, fall top part first, and land", () => {
    const t = timelineFor(3, 225);
    const before = hoverPart(50, 1, 0, t);
    expect(before.height).toBe(150);
    const mid = 64 - 10 + 12;
    expect(hoverPart(mid, 1, 0, t).height).toBeLessThan(
      hoverPart(mid, 1, 3, t).height,
    );
    expect(hoverPart(96, 1, 3, t).height).toBe(0);
  });
});

describe("parseCards", () => {
  it("reads title and detail, keeps five at most", () => {
    expect(parseCards("A | one\n\nB")).toEqual([
      { title: "A", detail: "one" },
      { title: "B", detail: "" },
    ]);
    expect(parseCards("a\nb\nc\nd\ne\nf")).toHaveLength(5);
  });
});
