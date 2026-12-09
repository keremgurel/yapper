import { describe, expect, it } from "vitest";
import { headlineSize, quoteSize, splitQuote } from "./quote-parts";
import {
  backCardPose,
  cardPose,
  HIGHLIGHT_AT_S,
  highlightAt,
  lineReveal,
  RISE_PX,
} from "./source-motion";

describe("splitQuote", () => {
  it("splits around the phrase, ignoring case", () => {
    expect(
      splitQuote("They did as badly as after a night awake.", "A NIGHT awake"),
    ).toEqual({
      before: "They did as badly as after ",
      marked: "a night awake",
      after: ".",
    });
  });

  it("marks nothing when the phrase is missing or empty", () => {
    expect(splitQuote("Sleep more.", "coffee").marked).toBe("");
    expect(splitQuote("Sleep more.", "").before).toBe("Sleep more.");
  });

  it("steps sizes down for long text", () => {
    expect(headlineSize("Short")).toBeGreaterThan(headlineSize("x".repeat(80)));
    expect(quoteSize("x".repeat(150))).toBeGreaterThanOrEqual(40);
  });
});

describe("the source card motion", () => {
  it("rises tipped back and soft, then rests flat and sharp", () => {
    const start = cardPose(0);
    expect(start.rise).toBeCloseTo(RISE_PX);
    expect(start.tiltXDeg).toBeCloseTo(34);
    expect(start.blur).toBeCloseTo(10);
    const rest = cardPose(2.5);
    expect(rest.rise).toBeCloseTo(0, 0);
    expect(Math.abs(rest.tiltXDeg)).toBeLessThan(0.3);
    expect(rest.blur).toBe(0);
  });

  it("rocks a little past flat before it settles", () => {
    const tilts = Array.from(
      { length: 40 },
      (_, i) => cardPose(i * 0.025).tiltXDeg,
    );
    expect(Math.min(...tilts)).toBeLessThan(-1);
  });

  it("brings the second card up a beat ahead", () => {
    expect(backCardPose(0.1).rise).toBeLessThan(cardPose(0.1).rise);
  });

  it("reveals the lines in reading order, then sweeps the marker", () => {
    expect(lineReveal(0.4, 0)).toBeGreaterThan(lineReveal(0.4, 2));
    expect(highlightAt(HIGHLIGHT_AT_S)).toBe(0);
    expect(highlightAt(HIGHLIGHT_AT_S + 0.3)).toBeGreaterThan(0.3);
    expect(highlightAt(HIGHLIGHT_AT_S + 1)).toBe(1);
  });
});
