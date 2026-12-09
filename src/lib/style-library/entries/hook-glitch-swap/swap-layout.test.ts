import { describe, expect, it } from "vitest";
import { layoutSwap, parseWords } from "./swap-layout";

describe("glitch swap layout", () => {
  it("reads up to four endings from a comma list", () => {
    expect(parseWords(" sleep, focus ,, income ")).toEqual([
      "sleep",
      "focus",
      "income",
    ]);
    expect(parseWords("a,b,c,d,e")).toHaveLength(4);
  });

  it("sizes every ending by the longest one", () => {
    const layout = layoutSwap("This changed my", "sleep, focus, income")!;
    expect(layout.wordSize * 6 * 0.63).toBeLessThanOrEqual(925);
  });

  it("returns nothing without an ending", () => {
    expect(layoutSwap("This changed my", " , ")).toBeNull();
  });
});
