import { describe, expect, it } from "vitest";
import {
  breakLines,
  fitSize,
  MAX_SIZE,
  textWidth,
  TITLE_WIDTH,
  tokenize,
} from "./title-layout";

describe("the title layout", () => {
  it("marks the phrase as one token, ignoring case and punctuation", () => {
    const tokens = tokenize("This one habit DOUBLED my views!", "doubled my");
    expect(tokens.map((t) => t.text)).toEqual([
      "This",
      "one",
      "habit",
      "DOUBLED my",
      "views!",
    ]);
    expect(tokens.filter((t) => t.marked).map((t) => t.text)).toEqual([
      "DOUBLED my",
    ]);
  });

  it("marks the last word when the phrase is missing or empty", () => {
    expect(tokenize("Post every day", "never").at(-1)).toEqual({
      text: "day",
      marked: true,
    });
    expect(tokenize("Post every day", "").at(-1)).toEqual({
      text: "day",
      marked: true,
    });
  });

  it("draws nothing for an empty title", () => {
    expect(tokenize("  ", "x")).toEqual([]);
  });

  it("keeps every line inside the title width", () => {
    const tokens = tokenize(
      "This one habit doubled my views in a single month",
      "doubled",
    );
    const size = fitSize(tokens);
    expect(size).toBe(MAX_SIZE);
    for (const line of breakLines(tokens, size)) {
      expect(
        textWidth(line.map((t) => t.text).join(" "), size),
      ).toBeLessThanOrEqual(TITLE_WIDTH);
    }
  });

  it("shrinks the type when one word is too long for a line", () => {
    const tokens = tokenize("Supercalifragilisticexpialidocious", "");
    expect(fitSize(tokens)).toBeLessThan(MAX_SIZE);
  });
});
