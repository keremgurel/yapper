import { describe, expect, it } from "vitest";
import { layoutClaim, lineEm, PLATE_MAX_W, tokenize } from "./layout";
import { gradientPercent, lightMask } from "./light-mask";

describe("tokenize", () => {
  it("keeps the chip phrase whole and matches without case or punctuation", () => {
    expect(tokenize("Free on every Pro plan", "pro")).toEqual([
      { text: "Free", chip: false },
      { text: "on", chip: false },
      { text: "every", chip: false },
      { text: "Pro", chip: true },
      { text: "plan", chip: false },
    ]);
    expect(tokenize("Ships in two days.", "two days")[2]).toEqual({
      text: "two days.",
      chip: true,
    });
  });

  it("gives no chip when the chip is empty or not in the claim", () => {
    expect(tokenize("Zero fees", "").some((t) => t.chip)).toBe(false);
    expect(tokenize("Zero fees", "Pro").some((t) => t.chip)).toBe(false);
  });
});

describe("layoutClaim", () => {
  it("keeps a short claim on one big line", () => {
    const layout = layoutClaim(tokenize("Zero fees", ""));
    expect(layout.lines).toHaveLength(1);
    expect(layout.size).toBeGreaterThanOrEqual(100);
  });

  it("splits a long claim into two balanced lines set bigger than one line could be", () => {
    const tokens = tokenize("Free on every Pro plan", "Pro");
    const layout = layoutClaim(tokens);
    expect(layout.lines).toHaveLength(2);
    expect(layout.size).toBeGreaterThan(90);
    const [a, b] = layout.lines.map(lineEm);
    expect(Math.abs(a - b)).toBeLessThan(3);
  });

  it("never estimates the plate wider than the frame allows", () => {
    const layout = layoutClaim(
      tokenize("Every single plan includes unlimited exports", ""),
    );
    expect(layout.width).toBeLessThanOrEqual(PLATE_MAX_W);
    expect(layout.size).toBeGreaterThanOrEqual(60);
  });

  it("draws nothing for an empty claim", () => {
    expect(layoutClaim([]).lines).toHaveLength(0);
  });
});

describe("the light mask", () => {
  it("puts the middle of the plate at the middle of the gradient", () => {
    expect(gradientPercent(0.5, 800, 300)).toBeCloseTo(50);
  });

  it("moves along the gradient as the light moves across", () => {
    expect(gradientPercent(0.8, 800, 300)).toBeGreaterThan(
      gradientPercent(0.2, 800, 300),
    );
    expect(lightMask(0.5, 800, 300, 0.2)).toContain("110deg");
  });
});
