import { describe, expect, it } from "vitest";
import { namesRepeatedPhrase } from "./repeated-phrase";

const speech = [
  "So the coffee is ground first. Then the coffee is brewed slowly.",
  "I tracked every coffee I bought for a whole year.",
];

describe("namesRepeatedPhrase", () => {
  it("flags a quoted phrase the creator says more than once", () => {
    expect(namesRepeatedPhrase('Zoom in when I say "the coffee"', speech)).toBe(
      true,
    );
    expect(
      namesRepeatedPhrase("Zoom in when I say “The coffee.”", speech),
    ).toBe(true);
  });

  it("flags an unquoted phrase after when I say", () => {
    expect(
      namesRepeatedPhrase("Pop a sound when I say the coffee", speech),
    ).toBe(true);
  });

  it("leaves a phrase said once", () => {
    expect(
      namesRepeatedPhrase("Zoom in when I say “brewed slowly”", speech),
    ).toBe(false);
  });

  it("leaves a request that also gives the time or the line", () => {
    expect(
      namesRepeatedPhrase("Zoom in when I say “the coffee” (0:04)", speech),
    ).toBe(false);
    expect(
      namesRepeatedPhrase("Zoom in the first time I say “the coffee”", speech),
    ).toBe(false);
  });

  it("matches whole words only", () => {
    expect(
      namesRepeatedPhrase("Zoom in when I say “coffee is”", [
        "coffee isn't cheap, coffee island",
      ]),
    ).toBe(false);
  });
});
