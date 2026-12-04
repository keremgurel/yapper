import { describe, expect, it } from "vitest";
import { parseWords } from "./parse-words";
import { finalSize, pillSize, stemSize, TEXT_WIDTH } from "./slot-layout";
import {
  backOut,
  BEAT_F,
  beatFrames,
  inPose,
  landPose,
  MIN_BEAT_F,
  outPose,
  slotState,
} from "./slot-motion";

describe("the pill slot", () => {
  it("rolls every line but the last and lands on the last", () => {
    expect(parseWords("a\n\n b \nend")).toEqual({
      pills: ["a", "b"],
      final: "end",
    });
    expect(parseWords("  ")).toEqual({ pills: [], final: "" });
  });

  it("keeps the recipe's 21 frame beat and only shortens it to 16 on a short clip", () => {
    expect(beatFrames(4, 6)).toBe(BEAT_F);
    expect(beatFrames(7, 3)).toBe(MIN_BEAT_F);
  });

  it("walks the pills a beat apart and then lands", () => {
    expect(slotState(5, 4, 21)).toBeNull();
    expect(slotState(12, 4, 21)).toEqual({ kind: "cycle", index: 0, beatF: 0 });
    expect(slotState(12 + 21 * 2 + 3, 4, 21)).toEqual({
      kind: "cycle",
      index: 2,
      beatF: 3,
    });
    expect(slotState(12 + 84 + 5, 4, 21)).toEqual({
      kind: "finale",
      sinceF: 5,
    });
  });

  it("brings the new pill up from 120 px and sends the old one 130 px up within 8 frames", () => {
    expect(inPose(0, false).y).toBeCloseTo(120);
    expect(inPose(8, false).y).toBeCloseTo(0);
    expect(inPose(9, false).blur).toBe(0);
    expect(outPose(7).y).toBeCloseTo(-130);
    expect(outPose(7).opacity).toBeCloseTo(0);
    expect(inPose(2, false).blur).toBeGreaterThan(0);
  });

  it("overshoots the landing once and settles", () => {
    const ease = backOut(1.4);
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(Math.max(...[0.5, 0.6, 0.7, 0.8].map(ease))).toBeGreaterThan(1);
    expect(landPose(4).opacity).toBe(0);
    expect(landPose(19).y).toBeCloseTo(0);
  });

  it("shrinks type so the longest word fits across", () => {
    expect(stemSize("I make videos about")).toBe(92);
    expect(pillSize(["Short"])).toBe(64);
    expect(pillSize(["A very long phrase for a pill"])).toBeLessThan(64);
    expect(finalSize("ok", 92)).toBe(92);
    expect(
      finalSize("a much longer landing word", 92) * 26 * 0.56,
    ).toBeLessThanOrEqual(TEXT_WIDTH + 1);
  });
});
