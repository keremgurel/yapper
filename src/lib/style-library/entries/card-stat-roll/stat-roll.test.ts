import { describe, expect, it } from "vitest";
import { formatStat, parseStat } from "./parse-stat";
import { countAt, LANDED_S, numberPose, wordPose } from "./roll-motion";
import { statLayout } from "./stat-layout";

describe("parseStat", () => {
  it("splits prefix, value and suffix", () => {
    expect(parseStat("50x")).toEqual({
      prefix: "",
      value: 50,
      decimals: 0,
      grouped: false,
      suffix: "x",
    });
    expect(parseStat("$12,400")).toMatchObject({
      prefix: "$",
      value: 12400,
      grouped: true,
    });
    expect(parseStat("3.5%")).toMatchObject({
      value: 3.5,
      decimals: 1,
      suffix: "%",
    });
    expect(parseStat("lots")).toBeNull();
  });

  it("writes counted values the way the target is written", () => {
    const money = parseStat("$12,400")!;
    expect(formatStat(money, 1234.4)).toBe("$1,234");
    expect(formatStat(money, money.value)).toBe("$12,400");
    expect(formatStat(parseStat("3.5%")!, 0)).toBe("0.0%");
  });
});

describe("the roll", () => {
  it("counts from zero and lands exactly on the value", () => {
    expect(countAt(0)).toBe(0);
    expect(countAt(LANDED_S)).toBeCloseTo(1);
    expect(countAt(LANDED_S + 2)).toBe(1);
  });

  it("races early and creeps late", () => {
    const early = countAt(0.45) - countAt(0.3);
    const late = countAt(1.6) - countAt(1.45);
    expect(early).toBeGreaterThan(late * 5);
  });

  it("starts the number big and soft and lands it crisp", () => {
    const start = numberPose(0.15);
    expect(start.scale).toBeCloseTo(1.16);
    expect(start.blur).toBeCloseTo(18);
    const landed = numberPose(LANDED_S);
    expect(landed.blur).toBeLessThan(0.3);
    expect(landed.scale).toBeCloseTo(1, 2);
  });

  it("drifts the words in from opposite sides, the first one first", () => {
    expect(wordPose(0.4, -1).x).toBeLessThan(0);
    expect(wordPose(0.9, 1).x).toBeGreaterThan(0);
    expect(wordPose(0.4, -1).opacity).toBeGreaterThan(wordPose(0.4, 1).opacity);
    expect(wordPose(3, 1)).toMatchObject({ x: 0, blur: 0, opacity: 1 });
  });
});

describe("statLayout", () => {
  it("keeps a short line on one line with a big number", () => {
    const layout = statLayout("Up to", "50x", "more reach");
    expect(layout.wrapped).toBe(false);
    expect(layout.numberSize).toBeGreaterThanOrEqual(200);
  });

  it("drops long trailing words to a second line", () => {
    const layout = statLayout("Over", "$12,400", "in my first month");
    expect(layout.wrapped).toBe(true);
    expect(layout.numberSize).toBeGreaterThanOrEqual(180);
  });
});
