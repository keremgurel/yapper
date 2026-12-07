import { describe, expect, it } from "vitest";
import { cursorTip } from "./cursor-path";
import { CONTROL_W, CONTROL_X, labelSize, segmentWidth } from "./toggle-layout";
import {
  iconScale,
  labelActive,
  pressAmount,
  thumbEdges,
} from "./toggle-motion";
import { parseSegments, planPresses } from "./toggle-plan";

describe("the toggle plan", () => {
  it("steps one segment per press", () => {
    const plan = planPresses(3, 3);
    expect(plan.start).toBe(0);
    expect(plan.presses.map((p) => [p.from, p.to])).toEqual([
      [0, 1],
      [1, 2],
    ]);
    expect(plan.presses[0].slideEnd - plan.presses[0].slideStart).toBe(8);
  });

  it("starts on the second when it ends on the first", () => {
    const plan = planPresses(2, 1);
    expect(plan.start).toBe(1);
    expect(plan.presses).toHaveLength(1);
    expect(plan.presses[0].to).toBe(0);
  });

  it("keeps three options at most", () => {
    expect(parseSegments("a\n\nb\nc\nd")).toEqual(["a", "b", "c"]);
  });
});

describe("the thumb", () => {
  const plan = planPresses(2, 2);
  const press = plan.presses[0];

  it("sits on the start before the slide and on the end after it settles", () => {
    expect(thumbEdges(press.slideStart, plan)).toMatchObject({
      left: 0,
      right: 1,
    });
    const after = thumbEdges(press.slideEnd + 10, plan);
    expect(after.left).toBeCloseTo(1, 6);
    expect(after.right).toBeCloseTo(2, 6);
  });

  it("stretches while it slides", () => {
    const mid = thumbEdges(press.slideStart + 3, plan);
    expect(mid.right - mid.left).toBeGreaterThan(1.05);
  });

  it("hands the word colour over continuously", () => {
    expect(labelActive(0.5, 0)).toBe(1);
    expect(labelActive(1, 0)).toBeCloseTo(0.5);
    expect(labelActive(1.5, 0)).toBe(0);
  });

  it("pops the new tick only after landing and drops the old one", () => {
    expect(iconScale(press.slideEnd - 1, plan, 1)).toBe(0);
    expect(iconScale(press.slideEnd + 4, plan, 1)).toBeGreaterThan(1);
    expect(iconScale(press.slideStart + 6, plan, 0)).toBe(0);
  });

  it("presses down and comes back up", () => {
    expect(pressAmount(press.click + 3, plan)).toBe(1);
    expect(pressAmount(press.click + 8, plan)).toBe(0);
  });
});

describe("the layout", () => {
  it("fits the longest word and its tick inside a segment", () => {
    const labels = ["Script", "Record", "Publish"];
    const size = labelSize(labels);
    expect(size * (0.6 * 7 + 1.38)).toBeLessThanOrEqual(segmentWidth(3));
    expect(CONTROL_X + CONTROL_W).toBeLessThanOrEqual(1080 - 60);
  });

  it("starts the pointer off frame", () => {
    const plan = planPresses(2, 1);
    const tip = cursorTip(20.01, plan, 240);
    expect(tip?.x).toBeGreaterThan(1080);
  });
});
