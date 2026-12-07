import { describe, expect, it } from "vitest";
import { chipRow, MERGE, PANEL, REST_Y, sourcePath } from "./funnel-geometry";
import {
  chipPose,
  curveDraw,
  funnelFrame,
  packetPhase,
  SHOT_S,
} from "./funnel-motion";
import { parseSources } from "./sources";

const atShare = (t: number) => t * SHOT_S;

describe("the funnel paths", () => {
  it("rest every chip on one row and end every path at the merge point", () => {
    for (const x of chipRow(4).xs) {
      const p = sourcePath(x);
      const rest = p.pointAt(p.len * p.f0);
      expect(rest.x).toBeCloseTo(x, 3);
      expect(rest.y).toBeCloseTo(REST_Y, 3);
      const end = p.pointAt(p.len);
      expect(end.x).toBeCloseTo(MERGE.x, 3);
      expect(end.y).toBeCloseTo(MERGE.y, 3);
    }
  });

  it("keeps four chips inside the panel", () => {
    const { xs, chipW } = chipRow(4);
    expect(xs[0] - chipW / 2).toBeGreaterThanOrEqual(24);
    expect(xs[3] + chipW / 2).toBeLessThanOrEqual(PANEL.width - 24);
  });
});

describe("the funnel motion", () => {
  it("draws the curves one after another and erases them only after the sources are gone", () => {
    expect(curveDraw(atShare(0.1), 0, 0).draw).toBeGreaterThan(
      curveDraw(atShare(0.1), 3, 0).draw,
    );
    expect(funnelFrame(atShare(0.74)).conv).toBeCloseTo(1);
    expect(funnelFrame(atShare(0.77)).erase).toBe(0);
  });

  it("shrinks slowly to a third, then fast to nothing", () => {
    const f0 = 0.2;
    expect(chipPose(0, 0, f0, 0).size).toBe(1);
    expect(chipPose(0, 0, f0, 0.75).size).toBeCloseTo(15 / 44);
    expect(chipPose(0, 0, f0, 1).size).toBe(0);
    const early = (1 - chipPose(0, 0, f0, 0.75).size) / 0.75;
    const late =
      (chipPose(0, 0, f0, 0.75).size - chipPose(0, 0, f0, 1).size) / 0.25;
    expect(late).toBeGreaterThan(early * 1.5);
  });

  it("runs packets out of phase and hides them before the merge", () => {
    expect(packetPhase(atShare(0.4), 0).phase).not.toBeCloseTo(
      packetPhase(atShare(0.4), 1).phase,
    );
    expect(packetPhase(atShare(0.8), 0).opacity).toBe(0);
  });

  it("pulses the merge point and ends on the open result card", () => {
    expect(funnelFrame(atShare(0.78)).badgeScale).toBeGreaterThan(1.1);
    const end = funnelFrame(SHOT_S + 2);
    expect(end.badgeScale).toBeCloseTo(1);
    expect(end.resolve).toBe(1);
    expect(end.labelInk).toBe(1);
  });
});

describe("parseSources", () => {
  it("keeps up to four non-empty lines", () => {
    expect(parseSources(" a \n\nb\nc\nd\ne")).toEqual(["a", "b", "c", "d"]);
  });
});
