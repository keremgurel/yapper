import { describe, expect, it } from "vitest";
import { closedWidth, layoutClose } from "./close-layout";

describe("letter close layout", () => {
  it("returns nothing for an empty word", () => {
    expect(layoutClose(" ")).toBeNull();
  });

  it("fills the frame with a long word and keeps the spread in bounds", () => {
    const layout = layoutClose("Introducing")!;
    const closed = closedWidth(11, layout.size);
    expect(closed).toBeLessThanOrEqual(905);
    expect(closed + layout.spreadPx * 10).toBeLessThanOrEqual(1500.01);
  });

  it("caps a short word's size and spreads it wide", () => {
    const layout = layoutClose("Day one")!;
    expect(layout.size).toBe(200);
    expect(layout.spreadPx).toBeGreaterThan(0.5 * layout.size);
  });
});
