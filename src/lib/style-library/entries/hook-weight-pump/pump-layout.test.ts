import { describe, expect, it } from "vitest";
import { layoutPump, tokenize } from "./pump-layout";

describe("weight pump layout", () => {
  it("marks the chosen word, ignoring case and punctuation", () => {
    const tokens = tokenize("This one habit, changed everything", "Habit");
    expect(tokens.filter((t) => t.pumped).map((t) => t.text)).toEqual([
      "habit,",
    ]);
  });

  it("falls back to the last word", () => {
    const tokens = tokenize("Sleep is the cheat code", "money");
    expect(tokens[tokens.length - 1].pumped).toBe(true);
  });

  it("sets a typical hook in two lines", () => {
    const layout = layoutPump("This one habit changed everything", "habit")!;
    expect(layout.lines).toHaveLength(2);
    expect(layout.size).toBeGreaterThanOrEqual(90);
  });

  it("returns nothing for an empty hook", () => {
    expect(layoutPump(" ", "x")).toBeNull();
  });
});
