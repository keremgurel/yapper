import { describe, expect, it } from "vitest";
import { layoutHook, MARGIN, TEXT_WIDTH, textWidth } from "./hook-layout";

describe("hook layout", () => {
  it("returns nothing for an empty hook", () => {
    expect(layoutHook("   ", 2.3)).toBeNull();
  });

  it("keeps every line inside the margins and within three lines", () => {
    const layout = layoutHook(
      "Nobody tells you how much the first second of a video matters",
      2.3,
    )!;
    expect(layout.lines.length).toBeLessThanOrEqual(3);
    const space = 0.25 * layout.size;
    for (const line of layout.lines) {
      const width =
        line.reduce((sum, w) => sum + textWidth(w, layout.size), 0) +
        space * (line.length - 1);
      expect(width).toBeLessThanOrEqual(TEXT_WIDTH);
    }
  });

  it("centres the pivot on the first word", () => {
    const layout = layoutHook("Stop editing like this", 2.3)!;
    expect(layout.leadCenterX).toBeCloseTo(
      MARGIN + textWidth("Stop", layout.size) / 2,
      5,
    );
    expect(layout.initialScale).toBe(2.3);
  });

  it("starts a long first word smaller so it stays on the frame", () => {
    const layout = layoutHook("Unbelievably simple", 2.3)!;
    const peak =
      textWidth("Unbelievably", layout.size) * layout.initialScale * 1.06;
    expect(peak).toBeLessThanOrEqual(1000.01);
  });
});
