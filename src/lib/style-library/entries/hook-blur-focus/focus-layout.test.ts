import { describe, expect, it } from "vitest";
import {
  balance,
  layoutFocus,
  TEXT_WIDTH,
  wordWidth,
  GAP_EM,
} from "./focus-layout";

describe("blur focus layout", () => {
  it("returns nothing for an empty hook", () => {
    expect(layoutFocus("  ")).toBeNull();
  });

  it("sets a short hook in two even lines inside the margins", () => {
    const layout = layoutFocus("Most people quit too early")!;
    expect(layout.lines).toHaveLength(2);
    for (const line of layout.lines) {
      const width =
        line.reduce((s, w) => s + wordWidth(w, layout.size), 0) +
        GAP_EM * layout.size * (line.length - 1);
      expect(width).toBeLessThanOrEqual(TEXT_WIDTH);
    }
  });

  it("balances lines by width, not by word count", () => {
    expect(balance(["a", "bb", "cccccccc"], 100, 2)).toEqual([
      ["a", "bb"],
      ["cccccccc"],
    ]);
  });

  it("starts the first word big enough to fill the frame, never past it", () => {
    const layout = layoutFocus("Stop doing cardio first")!;
    const start = wordWidth("Stop", layout.size) * layout.leadScale;
    expect(start).toBeGreaterThan(700);
    expect(start).toBeLessThanOrEqual(960.01);
  });
});
