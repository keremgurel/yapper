import { describe, expect, it } from "vitest";
import { initialsOf, parsePeople } from "./parse-people";
import {
  arrivals,
  bracketOpen,
  facePose,
  queueAt,
  quoteShown,
} from "./queue-motion";

describe("parsePeople", () => {
  it("reads Name | quote lines and takes initials", () => {
    const people = parsePeople("Dana K. | Booked out.\n\nJust a quote");
    expect(people).toEqual([
      { name: "Dana K.", quote: "Booked out.", initials: "DK" },
      { name: "", quote: "Just a quote", initials: "" },
    ]);
  });

  it("takes one or two letters", () => {
    expect(initialsOf("Omar")).toBe("O");
    expect(initialsOf("lena van der berg")).toBe("LB");
  });
});

describe("the queue", () => {
  const at = arrivals(3, 6);

  it("spreads arrivals and holds the last one", () => {
    expect(at[0]).toBeCloseTo(0.12);
    expect(at[2]).toBeCloseTo(6 - 1.7);
    expect(at[1]).toBeCloseTo((at[0] + at[2]) / 2);
  });

  it("starts a slot short and steps one person per arrival", () => {
    expect(queueAt(0, at)).toBe(-1);
    expect(queueAt(at[1] - 0.05, at)).toBeCloseTo(0, 2);
    expect(queueAt(5.9, at)).toBeCloseTo(2, 2);
  });

  it("overshoots a little on each step", () => {
    let peak = -1;
    for (let t = at[0]; t < at[1]; t += 0.01)
      peak = Math.max(peak, queueAt(t, at));
    expect(peak).toBeGreaterThan(0.02);
    expect(peak).toBeLessThan(0.2);
  });

  it("sharpens only the face in the bracket", () => {
    expect(facePose(1, 1)).toMatchObject({ scale: 1, blur: 0, opacity: 1 });
    const next = facePose(2, 1);
    expect(next.y).toBeGreaterThan(0);
    expect(next.scale).toBeCloseTo(0.5);
    expect(facePose(3, 1).opacity).toBe(0);
  });

  it("opens the bracket while moving and closes it after landing", () => {
    expect(bracketOpen(at[1] + 0.1, at)).toBeGreaterThan(0.8);
    expect(bracketOpen(at[1] + 0.8, at)).toBeLessThan(0.05);
  });

  it("swaps the quotes after each face lands", () => {
    expect(quoteShown(at[0] + 1, 0, at).opacity).toBe(1);
    expect(quoteShown(at[1] + 0.2, 0, at).opacity).toBe(0);
    expect(quoteShown(at[1] + 1, 1, at).opacity).toBe(1);
    expect(quoteShown(5.9, 2, at).opacity).toBe(1);
  });
});
