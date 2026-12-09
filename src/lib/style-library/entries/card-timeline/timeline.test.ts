import { describe, expect, it } from "vitest";
import { dateSize, parseStops } from "./parse-stops";
import {
  arriveS,
  cameraX,
  lineHead,
  SPACING,
  stepS,
  stopState,
} from "./timeline-motion";

describe("parseStops", () => {
  it("reads date | label lines, skips blanks and keeps five at most", () => {
    const stops = parseStops(
      "2021 | Started posting\n\n2022 | First deal\n2023|Quit\n2024 | a\n2025 | b\n2026 | c",
    );
    expect(stops).toHaveLength(5);
    expect(stops[0]).toEqual({ date: "2021", label: "Started posting" });
    expect(stops[2]).toEqual({ date: "2023", label: "Quit" });
  });

  it("draws nothing for a single stop", () => {
    expect(parseStops("2021 | Started")).toEqual([]);
  });
});

describe("dateSize", () => {
  it("keeps years big and shrinks long dates to fit", () => {
    expect(dateSize("2021", 380)).toBe(92);
    expect(dateSize("March 2024", 380)).toBeLessThan(92);
  });
});

describe("the timeline motion", () => {
  it("stretches the step to fill the clip within limits", () => {
    expect(stepS(4.6, 4)).toBeCloseTo((4.6 - 0.4 - 1.4) / 3);
    expect(stepS(20, 4)).toBe(1.2);
    expect(stepS(2, 5)).toBe(0.7);
  });

  it("pans so each stop is centred once it is reached", () => {
    const step = stepS(4.6, 4);
    expect(cameraX(0.2, 4, step)).toBe(0);
    for (let i = 0; i < 4; i += 1) {
      expect(cameraX(arriveS(i, step) + 0.01, 4, step)).toBeCloseTo(
        i * SPACING,
        0,
      );
    }
  });

  it("draws the line to each stop by the time it is reached", () => {
    const step = stepS(4.6, 4);
    expect(lineHead(0, 4, step)).toBeLessThan(0);
    expect(lineHead(arriveS(2, step), 4, step)).toBeCloseTo(2 * SPACING, 0);
    expect(lineHead(arriveS(2, step) - 0.2, 4, step)).toBeGreaterThanOrEqual(
      cameraX(arriveS(2, step) - 0.2, 4, step),
    );
  });

  it("highlights one stop at a time and keeps the last one lit", () => {
    const step = stepS(4.6, 4);
    const t = arriveS(1, step) + 0.3;
    expect(stopState(t, 1, 4, step).current).toBeCloseTo(1);
    expect(stopState(t, 0, 4, step).current).toBeLessThan(0.05);
    expect(stopState(t, 2, 4, step).reveal).toBe(0);
    expect(stopState(10, 3, 4, step).current).toBe(1);
  });
});
