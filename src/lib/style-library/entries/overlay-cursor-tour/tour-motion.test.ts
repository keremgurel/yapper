import { describe, expect, it } from "vitest";
import { placeCallout } from "./callout-place";
import {
  CLOSE_SCALE,
  OVERVIEW,
  PAGE,
  aimAt,
  cameraAt,
  toScreen,
} from "./tour-camera";
import { clickAt, pointerAt, stopResponse } from "./tour-pointer";
import { parseStops } from "./tour-stops";
import { tourTimeline } from "./tour-timeline";

const stops = parseStops("a\nb\nc\nd");
const world = stops.map((s) => ({ x: s.x * PAGE.width, y: s.y * PAGE.height }));
const aims = stops.map(aimAt);
const timeline = tourTimeline(4);

describe("the cursor tour", () => {
  it("keeps the recipe's beat: stops every 44 frames, pull back at 198, 240 in all", () => {
    expect(timeline.legStart(0)).toBe(22);
    expect(timeline.clickAt(0)).toBe(44);
    expect(timeline.clickAt(3)).toBe(176);
    expect(timeline.backAt).toBe(198);
    expect(timeline.endsAt).toBe(240);
  });

  it("starts and ends on the whole page", () => {
    expect(cameraAt(22, aims, timeline).s).toBeCloseTo(OVERVIEW.s, 3);
    const end = cameraAt(240, aims, timeline);
    expect(end.x).toBeCloseTo(OVERVIEW.x);
    expect(end.s).toBeCloseTo(OVERVIEW.s * 1.01, 3);
  });

  it("is in close-up and still when each click lands", () => {
    for (let k = 0; k < 4; k += 1) {
      const at = cameraAt(timeline.clickAt(k), aims, timeline);
      expect(at.s).toBeCloseTo(CLOSE_SCALE, 2);
      expect(at.x).toBeCloseTo(aims[k].x, 1);
    }
  });

  it("backs off mid-flight between stops", () => {
    const mid = cameraAt(timeline.legStart(1) + 12, aims, timeline);
    expect(mid.s).toBeLessThan(CLOSE_SCALE * 0.95);
  });

  it("gets the pointer there before the camera and keeps the stop on screen", () => {
    for (let k = 0; k < 4; k += 1) {
      const p = pointerAt(timeline.legStart(k) + 16, world, timeline);
      expect(p.x).toBeCloseTo(world[k].x, 1);
      const screen = toScreen(
        world[k],
        cameraAt(timeline.clickAt(k), aims, timeline),
      );
      expect(screen.x).toBeGreaterThan(80);
      expect(screen.x).toBeLessThan(1000);
      expect(screen.y).toBeGreaterThan(300);
      expect(screen.y).toBeLessThan(1700);
    }
  });

  it("never shows past the page in a close-up", () => {
    for (const aim of aims) {
      expect(aim.x - 540 / aim.s).toBeGreaterThanOrEqual(-0.01);
      expect(aim.x + 540 / aim.s).toBeLessThanOrEqual(PAGE.width + 0.01);
      expect(aim.y - 960 / aim.s).toBeGreaterThanOrEqual(-0.01);
      expect(aim.y + 960 / aim.s).toBeLessThanOrEqual(PAGE.height + 0.01);
    }
  });

  it("presses and ripples on each click", () => {
    expect(clickAt(timeline.clickAt(1), timeline).ripple).toBe(0);
    expect(clickAt(timeline.clickAt(1) + 0.5, timeline).press).toBeGreaterThan(
      0.8,
    );
    expect(clickAt(timeline.clickAt(1) + 20, timeline).ripple).toBe(-1);
  });

  it("shows a stop's callout only while there, and leaves its pin", () => {
    const k = 1;
    expect(stopResponse(timeline.clickAt(k), k, timeline).callout).toBe(0);
    expect(
      stopResponse(timeline.clickAt(k) + 18, k, timeline).callout,
    ).toBeGreaterThan(0.9);
    const later = stopResponse(timeline.leaveAt(k) + 10, k, timeline);
    expect(later.callout).toBe(0);
    expect(later.pin).toBeCloseTo(1, 1);
  });
});

describe("stops and callouts", () => {
  it("reads labels with an optional spot in percent", () => {
    expect(parseStops("Captions | 85 58\nPublish")).toEqual([
      { label: "Captions", x: 0.85, y: 0.58 },
      { label: "Publish", x: 0.66, y: 0.335 },
    ]);
  });

  it("keeps four stops at most, and tours four bare stops when empty", () => {
    expect(parseStops("a\nb\nc\nd\ne")).toHaveLength(4);
    expect(parseStops("").every((s) => s.label === "")).toBe(true);
  });

  it("keeps a callout inside the frame and flips it above near the bottom", () => {
    const box = placeCallout(1000, 900, "A long label that will need room");
    expect(box.left + box.width).toBeLessThanOrEqual(1010);
    expect(placeCallout(540, 1800, "Publish").below).toBe(false);
  });
});
