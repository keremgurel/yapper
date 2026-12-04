import { describe, expect, it } from "vitest";
import { hubLayout, LABEL_W, PANEL, pointAlong } from "./hub-geometry";
import { ALL_ON, hubFrame, pipePulse } from "./hub-motion";
import { initials, parseNodes } from "./nodes";

const at = (frame: number) => hubFrame(frame / 30);

describe("the hub map motion", () => {
  it("turns 180 degrees between frames 14 and 49, past halfway by frame 22", () => {
    expect(at(14).flipDeg).toBe(0);
    expect(at(22).flipDeg).toBeGreaterThan(90);
    expect(at(49).flipDeg).toBeCloseTo(180);
  });

  it("flashes only around the edge, peaking at frame 21", () => {
    expect(at(18).flash).toBe(0);
    expect(at(21).flash).toBe(1);
    expect(at(27).flash).toBe(0);
  });

  it("pops every app at frame 52 and grows every pipe from 62 to 71", () => {
    expect(at(52).iconAppear).toBeCloseTo(0);
    expect(at(65).iconAppear).toBe(1);
    expect(at(62).grow).toBeCloseTo(0);
    expect(at(ALL_ON).grow).toBe(1);
  });

  it("keeps the pulses moving at 4.6 px a frame once connected", () => {
    expect(at(101).flowPx - at(100).flowPx).toBeCloseTo(4.6);
    expect(at(80).flowIn).toBe(1);
    expect(pipePulse(3, 0)).not.toBeCloseTo(pipePulse(3, 1));
  });

  it("ends with the card at its own size", () => {
    expect(at(96).cardScale).toBeCloseTo(1);
    expect(at(0).cardScale).toBeCloseTo(1.3);
  });
});

describe("the hub map layout", () => {
  it("places one to five apps inside the panel, each pipe ending on the hub", () => {
    for (let n = 1; n <= 5; n += 1) {
      const pipes = hubLayout(n);
      expect(pipes).toHaveLength(n);
      for (const p of pipes) {
        expect(p.node[0] - LABEL_W / 2).toBeGreaterThanOrEqual(0);
        expect(p.node[0] + LABEL_W / 2).toBeLessThanOrEqual(PANEL.width);
        expect(p.length).toBeGreaterThan(30);
        expect(pointAlong(p, p.length)).toEqual(
          p.samples[p.samples.length - 1],
        );
      }
    }
  });
});

describe("app labels", () => {
  it("reads up to five, one per line", () => {
    expect(parseNodes("a\n\n b \nc\nd\ne\nf")).toEqual([
      "a",
      "b",
      "c",
      "d",
      "e",
    ]);
  });

  it("makes initials without logos", () => {
    expect(initials("Notion")).toBe("N");
    expect(initials("CapCut")).toBe("CC");
    expect(initials("Google Drive")).toBe("GD");
    expect(initials("yapper")).toBe("Y");
  });
});
