import { describe, expect, it } from "vitest";
import {
  caretAt,
  glowAt,
  pillPose,
  typedCount,
  typingEndS,
} from "./dictation-motion";
import { pillLayout, PILL_WIDTH } from "./pill-layout";

const f = (frame: number) => frame / 30;

describe("the dictation timeline", () => {
  it("keeps the recipe's frames for its 28 character line", () => {
    expect(typingEndS(28)).toBeCloseTo(f(64));
    expect(typedCount(f(8), 28)).toBe(0);
    expect(typedCount(f(10), 28)).toBe(1);
    expect(typedCount(f(64), 28)).toBe(28);
    expect(glowAt(f(10), 28)).toBe(1);
    expect(glowAt(f(72), 28)).toBe(0);
    expect(caretAt(f(1), 28)).toBe(0);
    expect(caretAt(f(30), 28)).toBe(1);
    expect(caretAt(f(74), 28)).toBe(0);
  });

  it("stretches the typing and the glow with a longer line", () => {
    expect(typedCount(f(90), 45)).toBeLessThan(45);
    expect(typedCount(f(98), 45)).toBe(45);
    expect(glowAt(f(80), 45)).toBeGreaterThan(0);
  });

  it("is visible within 2 frames and lands from 1.25 to 1 in 20", () => {
    expect(pillPose(0, 5).scale).toBe(1.25);
    expect(pillPose(f(2), 5).opacity).toBe(1);
    expect(pillPose(f(20), 5).scale).toBe(1);
    expect(pillPose(f(14), 5).blur).toBeCloseTo(0);
    expect(pillPose(5, 5).opacity).toBe(0);
  });
});

describe("the pill layout", () => {
  it("keeps a short line on one line at the largest size", () => {
    const layout = pillLayout("Cut a launch film for my app");
    expect(layout.lines).toBe(1);
    expect(layout.fontSize).toBeGreaterThanOrEqual(50);
  });

  it("puts a 40 to 50 character line on two lines, still large", () => {
    for (const n of [40, 45, 50]) {
      const layout = pillLayout("x".repeat(n));
      expect(layout.lines).toBeLessThanOrEqual(2);
      expect(layout.fontSize).toBeGreaterThanOrEqual(44);
    }
  });

  it("never widens the pill and grows only in height", () => {
    const short = pillLayout("Hi");
    const long = pillLayout("y".repeat(60));
    expect(PILL_WIDTH).toBe(940);
    expect(long.height).toBeGreaterThan(short.height);
  });
});
