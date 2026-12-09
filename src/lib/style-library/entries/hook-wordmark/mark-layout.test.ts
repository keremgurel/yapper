import { describe, expect, it } from "vitest";
import { layoutMark } from "./mark-layout";

describe("wordmark layout", () => {
  it("needs a first word", () => {
    expect(layoutMark(" ", "fridays")).toBeNull();
  });

  it("starts a lone first word with no shift", () => {
    expect(layoutMark("Founder", "")!.startShift).toBe(0);
  });

  it("shifts the first word by half the second word's width", () => {
    const layout = layoutMark("Founder", "fridays")!;
    expect(layout.second).toHaveLength(7);
    expect(layout.startShift).toBeGreaterThan(150);
    expect(layout.size).toBeLessThanOrEqual(150);
  });
});
