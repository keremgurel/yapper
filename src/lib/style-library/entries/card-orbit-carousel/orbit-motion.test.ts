import { describe, expect, it } from "vitest";
import {
  azimuth,
  captionAt,
  depthOf,
  ENTER_FRAMES,
  FPS,
  lightOf,
  spinFrame,
  turnAt,
  turnFrames,
} from "./orbit-motion";
import { parseOrbitCards } from "./parse-cards";
import { captionTitleSize, cardTitleSize } from "./layout";

describe("the orbit ring", () => {
  it("keeps the recipe's beat: eight cards make one turn in 168 frames", () => {
    expect(turnFrames(8)).toBe(168);
    expect(turnAt(168, 8) - turnAt(0, 8)).toBeCloseTo(1);
  });

  it("loops without a jump", () => {
    for (const n of [3, 5, 8]) {
      const end = turnFrames(n);
      expect(turnAt(end, n) - 1).toBeCloseTo(turnAt(0, n));
    }
  });

  it("only ever turns one way", () => {
    let last = turnAt(0, 6);
    for (let f = 1; f <= turnFrames(6); f += 1) {
      const now = turnAt(f, 6);
      expect(now).toBeGreaterThan(last);
      last = now;
    }
  });

  it("centres each card in the middle of its hold", () => {
    for (const n of [3, 8]) {
      const mid = turnAt(4, n) * 360;
      expect(azimuth(0, n, mid)).toBeCloseTo(0);
      const nextMid = turnAt(21 + 4, n) * 360;
      expect(azimuth(1, n, nextMid)).toBeCloseTo(0);
    }
  });

  it("keeps the front card lit through the whole hold", () => {
    for (const n of [3, 5, 8]) {
      for (let f = 0; f <= 8; f += 1) {
        expect(lightOf(azimuth(0, n, turnAt(f, n) * 360))).toBeGreaterThan(0.5);
      }
    }
  });

  it("hazes the back of the ring and lights only near the front", () => {
    expect(depthOf(0)).toBe(0);
    expect(depthOf(180)).toBeCloseTo(1);
    expect(lightOf(0)).toBe(1);
    expect(lightOf(30)).toBe(0);
  });

  it("holds the first card while the ring rises in", () => {
    expect(spinFrame(0, 5)).toBe(0);
    expect(spinFrame((ENTER_FRAMES - 1) / FPS, 5)).toBe(0);
    expect(spinFrame((ENTER_FRAMES + 30) / FPS, 5)).toBeCloseTo(30);
  });

  it("rolls the caption to the next card during the glide only", () => {
    expect(captionAt(3, 5)).toEqual({ current: 0, next: 1, roll: 0 });
    expect(captionAt(20.99, 5).roll).toBeGreaterThan(0.99);
    expect(captionAt(4 * 21 + 2, 5)).toMatchObject({ current: 4, next: 0 });
  });
});

describe("parseOrbitCards", () => {
  it("reads title | caption, needs three, keeps eight", () => {
    expect(parseOrbitCards("a | one\nb")).toEqual([]);
    expect(parseOrbitCards("a | one\n\n b \nc|x|y")).toEqual([
      { title: "a", caption: "one" },
      { title: "b", caption: "" },
      { title: "c", caption: "x|y" },
    ]);
    expect(parseOrbitCards("1\n2\n3\n4\n5\n6\n7\n8\n9\n10")).toHaveLength(8);
  });
});

describe("text sizes", () => {
  it("shrinks long titles but never below readable", () => {
    expect(cardTitleSize("Mic")).toBe(32);
    expect(cardTitleSize("Teleprompterization")).toBeGreaterThanOrEqual(22);
    expect(
      captionTitleSize("A very long name for one tool"),
    ).toBeGreaterThanOrEqual(40);
  });
});
