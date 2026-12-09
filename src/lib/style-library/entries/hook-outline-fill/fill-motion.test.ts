import { describe, expect, it } from "vitest";
import {
  FILL_S,
  FILL_START_S,
  fillLevel,
  highlightOpacity,
  letterDrawn,
  restIn,
  waveAmplitude,
  wavePath,
} from "./fill-motion";

describe("outline fill motion", () => {
  it("draws letters one after another and finishes each outline", () => {
    expect(letterDrawn(0.1, 0)).toBeGreaterThan(letterDrawn(0.1, 3));
    expect(letterDrawn(FILL_START_S, 3)).toBe(1);
  });

  it("is empty until the fill starts and full when it ends", () => {
    expect(fillLevel(FILL_START_S)).toBe(0);
    expect(fillLevel(FILL_START_S + FILL_S / 2)).toBeGreaterThan(0.3);
    expect(fillLevel(FILL_START_S + FILL_S)).toBe(1);
  });

  it("calms the surface and drops the highlight once full", () => {
    expect(waveAmplitude(FILL_START_S + FILL_S / 2)).toBeGreaterThan(0.02);
    expect(waveAmplitude(FILL_START_S + FILL_S + 0.1)).toBeCloseTo(0, 5);
    expect(highlightOpacity(FILL_START_S + FILL_S + 0.1)).toBe(0);
    expect(highlightOpacity(FILL_START_S + FILL_S * 0.4)).toBeGreaterThan(0.5);
  });

  it("brings the rest of the line in before the fill", () => {
    expect(restIn(FILL_START_S + 0.6, 0)).toBeGreaterThan(0.95);
  });

  it("closes the liquid path and leaves the surface line open", () => {
    expect(wavePath(100, 5, 0, 300, 200, true).endsWith("Z")).toBe(true);
    expect(wavePath(100, 5, 0, 300, 200, false).includes("Z")).toBe(false);
  });
});
