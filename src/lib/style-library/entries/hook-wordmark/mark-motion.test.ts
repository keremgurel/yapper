import { describe, expect, it } from "vitest";
import {
  caretOpacity,
  firstLand,
  glide,
  letterIn,
  tagIn,
  TYPE_START_S,
  typedAt,
  typedCount,
} from "./mark-motion";

describe("wordmark motion", () => {
  it("lands the first word from a little big to size, sharp", () => {
    expect(firstLand(0.02).scale).toBeGreaterThan(1.15);
    const settled = firstLand(1.2);
    expect(settled.scale).toBeCloseTo(1, 3);
    expect(settled.blur).toBe(0);
    expect(settled.opacity).toBe(1);
  });

  it("types the light word one letter at a time after the first lands", () => {
    expect(letterIn(TYPE_START_S - 0.01, 0)).toBe(0);
    expect(letterIn(TYPE_START_S + 0.1, 0)).toBe(1);
    expect(letterIn(TYPE_START_S + 0.1, 3)).toBe(0);
    expect(typedCount(typedAt(7), 7)).toBe(7);
  });

  it("glides the lockup to centre as it types", () => {
    expect(glide(TYPE_START_S, 7)).toBe(1);
    expect(glide(typedAt(7) + 0.2, 7)).toBe(0);
    expect(glide(1, 0)).toBe(0);
  });

  it("blinks the caret after typing, then drops it", () => {
    expect(caretOpacity(typedAt(7) - 0.05, 7)).toBe(1);
    const blinks = [0.1, 0.35, 0.6, 0.85].map((d) =>
      caretOpacity(typedAt(7) + d, 7),
    );
    expect(blinks).toContain(0);
    expect(blinks).toContain(1);
    expect(caretOpacity(typedAt(7) + 2, 7)).toBe(0);
  });

  it("brings the tagline in after the name", () => {
    expect(tagIn(typedAt(7), 7)).toBe(0);
    expect(tagIn(typedAt(7) + 1, 7)).toBe(1);
  });
});
