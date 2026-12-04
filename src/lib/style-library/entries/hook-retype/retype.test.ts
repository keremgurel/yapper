import { describe, expect, it } from "vitest";
import { blockHeight, fitSize, lineCount } from "./retype-layout";
import {
  retypeFrame,
  retypeLengthS,
  retypeMarks,
  retypeScript,
} from "./retype-timeline";

/** The recipe's own line: "just a slideshow" corrected to "just your cinematic crew". */
const recipe = retypeScript("just", "a slideshow", "your cinematic crew");
const at = (frame: number) => retypeFrame(recipe, frame / 30);

describe("the error-retype timeline", () => {
  it("hits the recipe's frame marks", () => {
    const m = retypeMarks(recipe);
    expect(m.pauseAt).toBe(32);
    expect(m.deleteAt).toBe(48);
    expect(m.retypeAt).toBe(68);
    expect(m.typedAt).toBe(95);
    expect(m.caretOffAt).toBe(115);
  });

  it("types at 2 frames a character", () => {
    expect(at(0).shown).toBe(0);
    expect(at(2).shown).toBe(1);
    expect(at(4).shown).toBe(2);
    expect(at(32).shown).toBe(16);
  });

  it("backspaces down to the stem and never into it", () => {
    expect(at(48)).toMatchObject({ line: "first", shown: 15 });
    expect(at(62)).toMatchObject({ line: "first", shown: 6 });
    expect(at(66)).toMatchObject({ line: "second", shown: 5 });
  });

  it("retypes at 1.5 frames a character after a breath", () => {
    expect(at(67).shown).toBe(5);
    expect(at(68).shown).toBe(6);
    expect(at(95).shown).toBe(recipe.second.length);
  });

  it("keeps the caret steady while working and blinks it while hesitating", () => {
    expect(at(10).caret).toBe(true);
    expect([32, 36, 40, 44].map((f) => at(f).caret)).toEqual([
      true,
      false,
      true,
      false,
    ]);
    expect(at(55).caret).toBe(true);
    expect([95, 100, 105, 110].map((f) => at(f).caret)).toEqual([
      true,
      false,
      true,
      false,
    ]);
    expect(at(116).caret).toBe(false);
  });

  it("ends on a 50 frame still", () => {
    expect(retypeLengthS(recipe) * 30).toBe(160);
  });

  it("works without a stem", () => {
    const bare = retypeScript("", "slow", "fast");
    expect(bare.keep).toBe(0);
    expect(retypeFrame(bare, 100).shown).toBe(4);
  });
});

describe("the hook layout", () => {
  it("wraps a long line", () => {
    expect(lineCount("Editing is a 10 minute job", 104)).toBe(2);
    expect(lineCount("", 104)).toBe(0);
  });

  it("shrinks to keep both takes in three lines", () => {
    const long =
      "This is a very long hook line that keeps going well past what fits";
    expect(lineCount(long, fitSize([long]))).toBeLessThanOrEqual(3);
    expect(fitSize(["Short"])).toBe(104);
  });

  it("reserves the height of the taller take", () => {
    expect(blockHeight(["One", "One two three four five six"], 100)).toBe(
      2 * 100 * 1.12,
    );
  });
});
