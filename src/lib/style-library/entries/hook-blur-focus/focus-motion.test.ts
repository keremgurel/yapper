import { describe, expect, it } from "vitest";
import {
  LEAD_HANG_S,
  leadFocus,
  settledAt,
  WORD_SCALE,
  wordFocus,
  wordStart,
} from "./focus-motion";

describe("rack focus motion", () => {
  it("starts the first word huge, soft and faint in the middle of the frame", () => {
    const start = leadFocus(0.05, 3);
    expect(start.scale).toBeGreaterThan(3);
    expect(start.travel).toBe(1);
    expect(start.blur).toBeGreaterThan(20);
    expect(start.opacity).toBeLessThan(0.7);
  });

  it("lands the first word at its size before it is fully sharp", () => {
    const t = LEAD_HANG_S + 0.5;
    const mid = leadFocus(t, 3);
    expect(mid.scale).toBeLessThan(1.1);
    expect(mid.blur).toBeGreaterThan(1);
  });

  it("settles the first word exactly", () => {
    const end = leadFocus(2, 3);
    expect(end.scale).toBeCloseTo(1, 6);
    expect(end.travel).toBeCloseTo(0, 6);
    expect(end.blur).toBeCloseTo(0, 6);
    expect(end.opacity).toBeCloseTo(1, 6);
  });

  it("keeps a following word hidden until its turn, then racks it in place", () => {
    expect(wordFocus(wordStart(2) - 0.01, 2).opacity).toBe(0);
    const early = wordFocus(wordStart(2) + 0.05, 2);
    expect(early.scale).toBeGreaterThan(WORD_SCALE * 0.7);
    expect(early.travel).toBe(0);
    const end = wordFocus(settledAt(3) + 0.01, 2);
    expect(end.scale).toBeCloseTo(1, 4);
    expect(end.blur).toBeCloseTo(0, 4);
  });

  it("brings words in one after another", () => {
    expect(wordStart(2)).toBeGreaterThan(wordStart(1));
    expect(settledAt(6)).toBeLessThan(2.2);
  });
});
