import { describe, expect, it } from "vitest";
import { layoutFill } from "./fill-layout";

describe("outline fill layout", () => {
  it("returns nothing without a big word", () => {
    expect(layoutFill(" ", "beats motivation")).toBeNull();
  });

  it("caps the size of a short word and shrinks a long one", () => {
    expect(layoutFill("Cash", "")!.size).toBe(230);
    expect(layoutFill("Discipline", "")!.size).toBeLessThan(160);
  });

  it("wraps a long rest of the line", () => {
    const layout = layoutFill(
      "Cash",
      "is not the thing that makes a business last for years",
    )!;
    expect(layout.rest.length).toBeGreaterThan(1);
    expect(layoutFill("Cash", "")!.rest).toEqual([]);
  });
});
