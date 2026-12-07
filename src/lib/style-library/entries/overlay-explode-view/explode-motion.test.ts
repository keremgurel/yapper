import { describe, expect, it } from "vitest";
import {
  calloutBeats,
  COLUMN,
  columnRows,
  rightEdgeMiddle,
} from "./callout-layout";
import {
  cameraAt,
  closeFrame,
  layerLift,
  project,
  stackBeats,
} from "./explode-motion";
import { parseLayers } from "./parse-layers";
import { PAGE, risingLayers } from "./phone-layers";

describe("the exploded view", () => {
  it("keeps the card's timing: the last of five layers lands at 134", () => {
    expect(closeFrame(5)).toBe(134);
    expect(closeFrame(4)).toBe(131);
  });

  it("lifts layers one after another and overshoots once", () => {
    expect(layerLift(24, 0, 4)).toBe(0);
    expect(layerLift(30, 0, 4)).toBeGreaterThan(layerLift(30, 1, 4));
    const peak = Math.max(
      ...Array.from({ length: 40 }, (_, i) => layerLift(30 + i, 0, 4)),
    );
    expect(peak).toBeGreaterThan(1.02);
    expect(layerLift(95, 0, 4)).toBeCloseTo(1, 1);
  });

  it("puts every layer back on the screen by the landing", () => {
    const end = closeFrame(4);
    for (let rank = 0; rank < 4; rank += 1) {
      expect(layerLift(end, rank, 4)).toBeCloseTo(0, 5);
    }
  });

  it("crouches before the burst and thuds on landing", () => {
    expect(stackBeats(23, 4).crouch).toBeLessThan(-4);
    expect(stackBeats(closeFrame(4), 4).thud).toBeCloseTo(8);
    expect(stackBeats(80, 4).spread).toBeCloseTo(1);
  });

  it("orbits 10 degrees and eases the tilt while apart", () => {
    expect(cameraAt(0).rx).toBe(54);
    expect(cameraAt(110).rx).toBeCloseTo(50);
    expect(cameraAt(110).rz - cameraAt(30).rz).toBeCloseTo(10, 0);
  });

  it("projects the page centre to the frame centre with no offset", () => {
    const cam = { rx: 54, rz: -34, s: 1, cx: 0, cy: 0 };
    const p = project(cam, PAGE, PAGE.width / 2, PAGE.height / 2, 0);
    expect(p.x).toBeCloseTo(540);
    expect(p.y).toBeCloseTo(960);
    expect(project(cam, PAGE, 300, 600, 200).y).toBeLessThan(960);
  });
});

describe("labels", () => {
  it("keep their rows apart and inside the column", () => {
    const rows = columnRows([900, 905, 2000]);
    expect(rows[1] - rows[0]).toBeGreaterThanOrEqual(COLUMN.gap);
    expect(Math.max(...rows)).toBeLessThanOrEqual(COLUMN.bottom);
  });

  it("anchor on the edge farthest right", () => {
    const a = rightEdgeMiddle([
      { x: 0, y: 0 },
      { x: 10, y: 4 },
      { x: 2, y: 8 },
      { x: 12, y: 10 },
    ]);
    expect(a).toEqual({ x: 11, y: 7 });
  });

  it("appear in order and leave top first", () => {
    expect(calloutBeats(60, 0).draw).toBeGreaterThan(calloutBeats(60, 1).draw);
    expect(calloutBeats(110, 0).out).toBeGreaterThan(calloutBeats(110, 3).out);
  });

  it("raise the top layers first, one per label", () => {
    expect(risingLayers(2)).toEqual([2, 3]);
    expect(risingLayers(9)).toEqual([0, 1, 2, 3]);
    expect(parseLayers("A | one\n\nB\nC\nD\nE")).toHaveLength(4);
    expect(parseLayers("A | one")[0]).toEqual({ title: "A", detail: "one" });
  });
});
