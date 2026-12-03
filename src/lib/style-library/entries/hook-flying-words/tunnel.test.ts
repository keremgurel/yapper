import { describe, expect, it } from "vitest";
import {
  lifeOpacity,
  MIN_WORDS,
  passProgress,
  project,
  tunnelWords,
} from "./tunnel";

describe("the word tunnel", () => {
  it("repeats a short list up to the minimum and drops empty entries", () => {
    const words = tunnelWords("hooks, , cuts,captions ");
    expect(words.length).toBeGreaterThanOrEqual(MIN_WORDS);
    expect(words.slice(0, 3).map((w) => w.text)).toEqual([
      "hooks",
      "cuts",
      "captions",
    ]);
  });

  it("draws nothing without words", () => {
    expect(tunnelWords(" , ")).toEqual([]);
  });

  it("lays the same words out the same way every time", () => {
    expect(tunnelWords("a,b,c")).toEqual(tunnelWords("a,b,c"));
  });

  it("follows the life curve: bright by a quarter, half by 0.6, gone at the camera", () => {
    expect(lifeOpacity(0)).toBe(0);
    expect(lifeOpacity(0.25)).toBe(1);
    expect(lifeOpacity(0.6)).toBeCloseTo(0.5);
    expect(lifeOpacity(1)).toBe(0);
  });

  it("loops: a word is where it started after one pass", () => {
    expect(passProgress(3, 3, 0.4)).toBeCloseTo(0.4);
    expect(passProgress(0, 3, 0.4)).toBeCloseTo(0.4);
  });

  it("grows a word and pushes it outwards as it comes closer", () => {
    const far = project(100, 100, 0.1, 0, 540, 960);
    const near = project(100, 100, 0.9, 0, 540, 960);
    expect(near.scale).toBeGreaterThan(far.scale);
    expect(near.x - 540).toBeGreaterThan(far.x - 540);
  });
});
