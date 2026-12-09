import { describe, expect, it } from "vitest";
import { particles } from "./burst-particles";
import { cursorPoint } from "./cursor-path";
import { boxLayout, lineCount } from "./prompt-layout";
import {
  beats,
  burstAt,
  cameraScale,
  cursorPose,
  pressAt,
  sentAt,
  typedCount,
  TYPE_AT,
} from "./prompt-timeline";

const PROMPT = "Build a booking page for my coaching calls";
const b = beats(PROMPT.length);

describe("the prompt box", () => {
  it("is two lines tall at least and three at most", () => {
    expect(lineCount("Hi")).toBe(2);
    expect(lineCount(PROMPT)).toBe(2);
    expect(lineCount("word ".repeat(30))).toBe(3);
  });

  it("puts the send button in the bottom right corner", () => {
    const layout = boxLayout(PROMPT, 1300);
    expect(layout.sendX).toBeGreaterThan(900);
    expect(layout.sendY).toBeGreaterThan(1300);
    expect(layout.sendY).toBeLessThan(layout.top + layout.height);
  });
});

describe("the timeline", () => {
  it("types the whole prompt before the push", () => {
    expect(typedCount(TYPE_AT - 0.1, PROMPT.length)).toBe(0);
    expect(typedCount(b.typedEnd, PROMPT.length)).toBe(PROMPT.length);
    expect(b.pushAt).toBeGreaterThan(b.typedEnd);
  });

  it("pushes in for the click and comes back to rest", () => {
    expect(cameraScale(b.pushAt, b, 1.5)).toBe(1);
    expect(cameraScale(b.clickAt, b, 1.5)).toBeCloseTo(1.5);
    expect(cameraScale(b.pullAt + 1, b, 1.5)).toBe(1);
    expect(cameraScale(b.clickAt, b, 1)).toBe(1);
  });

  it("brings the cursor onto the button before it presses", () => {
    expect(cursorPose(b.clickAt, b).travel).toBeGreaterThan(0.98);
    expect(pressAt(b.clickAt + 0.08, b)).toBeCloseTo(1);
    expect(pressAt(b.clickAt + 0.5, b)).toBeLessThan(0.02);
    expect(cursorPoint(900, 1400, 1, 0)).toEqual({ x: 900, y: 1400 });
  });

  it("bursts only after the click and ends sending", () => {
    expect(burstAt(b.clickAt, b)).toBe(0);
    expect(particles(burstAt(b.clickAt + 0.2, b))).toHaveLength(14);
    expect(particles(1)).toHaveLength(0);
    expect(sentAt(b.clickAt + 1, b)).toBeCloseTo(1);
  });

  it("is done well inside the preview", () => {
    expect(b.pullAt + 0.7).toBeLessThan(5.5 - 0.6);
  });
});
