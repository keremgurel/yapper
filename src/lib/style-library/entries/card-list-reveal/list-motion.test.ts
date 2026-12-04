import { describe, expect, it } from "vitest";
import {
  listDrift,
  listLayout,
  rowPose,
  rowStart,
  STAGGER_F,
  WINDOW_F,
} from "./list-motion";
import { parseItems } from "./parse-items";

describe("the list reveal", () => {
  it("keeps the recipe's timing: first row at 2, then every 10 frames, 24 frames each", () => {
    expect(rowStart(0)).toBe(2);
    expect(rowStart(5)).toBe(52);
    expect(STAGGER_F).toBe(10);
    expect(WINDOW_F).toBe(24);
  });

  it("starts each row small, low and soft and lands it sharp at full size", () => {
    const before = rowPose(rowStart(2), 2);
    expect(before.opacity).toBe(0);
    expect(before.scale).toBeCloseTo(0.82);
    expect(before.y).toBeCloseTo(44);
    expect(before.blurPx).toBeCloseTo(8);
    const after = rowPose(rowStart(2) + WINDOW_F + 4, 2);
    expect(after.opacity).toBe(1);
    expect(after.scale).toBeCloseTo(1);
    expect(after.y).toBeCloseTo(0);
    expect(after.blurPx).toBeCloseTo(0);
    expect(after.detail).toBeCloseTo(1);
  });

  it("overshoots a little and is opaque before halfway", () => {
    const peak = Math.max(
      ...Array.from({ length: 24 }, (_, f) => rowPose(2 + f, 0).scale),
    );
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThan(1.01);
    expect(rowPose(2 + 11, 0).opacity).toBe(1);
  });

  it("drifts 96 px up at an even speed over a 4 second clip and does not come back", () => {
    expect(listDrift(0, 120)).toBeCloseTo(48);
    expect(listDrift(119, 120)).toBeCloseTo(-48);
    expect(listDrift(60, 120) - listDrift(59, 120)).toBeCloseTo(
      listDrift(10, 120) - listDrift(9, 120),
    );
  });

  it("drifts less, not faster, in a short clip", () => {
    const step = listDrift(1, 30) - listDrift(0, 30);
    expect(Math.abs(step)).toBeLessThanOrEqual(96 / 119 + 1e-9);
  });

  it("keeps seven rows below the face", () => {
    const layout = listLayout(7, 1420);
    expect(layout.top - 48).toBeGreaterThan(1050);
    expect(layout.top + layout.height + 48).toBeLessThan(1880);
  });
});

describe("parseItems", () => {
  it("reads one item per line with an optional detail", () => {
    expect(parseItems("Script | 10 min\n\n  Record  \n| nothing")).toEqual([
      { label: "Script", detail: "10 min" },
      { label: "Record", detail: "" },
    ]);
  });

  it("keeps at most seven", () => {
    expect(parseItems("a\nb\nc\nd\ne\nf\ng\nh\ni")).toHaveLength(7);
  });
});
