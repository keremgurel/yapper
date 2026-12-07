import { describe, expect, it } from "vitest";
import { gradientAt } from "./gradient-motion";
import { LAND_START, planLines, wordPose } from "./line-motion";
import { parseLines } from "./parse-lines";
import { SLAM_LENGTH, SLAM_START, slamAt } from "./slam-motion";

describe("the gradient stages", () => {
  it("always adds the layers up to one", () => {
    for (let f = 0; f <= 220; f += 3) {
      const { linear, radial, conic } = gradientAt(f).weights;
      expect(linear + radial + conic).toBeCloseTo(1);
    }
  });

  it("keeps the recipe's sweep, spot and ring", () => {
    expect(gradientAt(0).linear.angleDeg).toBeCloseTo(18);
    expect(gradientAt(68).linear.angleDeg).toBeCloseTo(198);
    expect(gradientAt(132).radial.radius).toBeCloseTo(80);
    expect(gradientAt(200).conic.fromDeg).toBeCloseTo(250);
    expect(gradientAt(90).weights.radial).toBeCloseTo(1);
  });
});

describe("the slam", () => {
  it("presses to dark in about 0.36 seconds", () => {
    expect(slamAt(SLAM_START).flip).toBe(0);
    expect(slamAt(SLAM_START + SLAM_LENGTH).flip).toBeCloseTo(1);
    expect(SLAM_LENGTH / 30).toBeCloseTo(0.36, 1);
  });

  it("has the bloom fully risen as the slam starts", () => {
    expect(slamAt(SLAM_START).rise).toBeCloseTo(1);
    expect(slamAt(60).rise).toBe(0);
  });
});

describe("the title lines", () => {
  it("lands the last line after the slam and the rest before it", () => {
    const plans = planLines(["one two", "three four", "five"]);
    expect(plans.map((p) => p.entrance)).toEqual(["reveal", "reveal", "land"]);
    expect(plans[1].exit.kind).toBe("melt");
    expect(plans[2].start).toBe(LAND_START);
  });

  it("has the melting line gone by the time the field is dark", () => {
    const [plan] = planLines(["three short words", "last"]);
    for (let i = 0; i < 3; i += 1) {
      expect(wordPose(SLAM_START + SLAM_LENGTH, plan, i).opacity).toBeLessThan(
        0.01,
      );
    }
  });

  it("settles the last line to the title colour", () => {
    const [plan] = planLines(["alone"]);
    const end = wordPose(LAND_START + 40, plan, 0);
    expect(end.settle).toBeCloseTo(1);
    expect(end.opacity).toBeCloseTo(1);
    expect(wordPose(LAND_START + 4, plan, 0).settle).toBe(0);
  });

  it("reads at most three lines", () => {
    expect(parseLines("a\n\n b \nc\nd")).toEqual(["a", "b", "c"]);
  });
});
