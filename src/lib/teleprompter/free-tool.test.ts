import { describe, expect, it } from "vitest";

import {
  DEFAULT_SETTINGS,
  clamp,
  countWords,
  formatDuration,
  parseStored,
  pixelsPerSecond,
  secondsRemaining,
  serializeState,
} from "@/lib/teleprompter/free-tool";

describe("countWords", () => {
  it("counts whitespace-separated words", () => {
    expect(countWords("  Hello   there,\nfriend ")).toBe(3);
    expect(countWords("well-known")).toBe(1);
  });
  it("returns zero for an empty script", () => {
    expect(countWords("")).toBe(0);
    expect(countWords(" \n\t ")).toBe(0);
  });
});

describe("pixelsPerSecond", () => {
  it("scrolls 100 words in 60 seconds at 100 wpm", () => {
    // 1000px of text holding 100 words at 100 wpm should cover 1000px in 60s.
    expect(pixelsPerSecond(100, 1000, 100)).toBeCloseTo(1000 / 60);
  });
  it("doubles when the pace doubles", () => {
    expect(pixelsPerSecond(200, 800, 80)).toBeCloseTo(
      2 * pixelsPerSecond(100, 800, 80),
    );
  });
  it("does not scroll an empty script", () => {
    expect(pixelsPerSecond(140, 0, 0)).toBe(0);
    expect(pixelsPerSecond(140, 500, 0)).toBe(0);
  });
});

describe("secondsRemaining and formatDuration", () => {
  it("turns words left into seconds", () => {
    expect(secondsRemaining(140, 140)).toBe(60);
    expect(secondsRemaining(0, 140)).toBe(0);
  });
  it("formats minutes and hours", () => {
    expect(formatDuration(83)).toBe("1:23");
    expect(formatDuration(5)).toBe("0:05");
    expect(formatDuration(3725)).toBe("1:02:05");
    expect(formatDuration(-4)).toBe("0:00");
  });
});

describe("saved state", () => {
  it("round-trips a script and its settings", () => {
    const state = {
      script: "My script",
      settings: { ...DEFAULT_SETTINGS, speed: 180, mirror: true },
    };
    expect(parseStored(serializeState(state))).toEqual(state);
  });
  it("falls back to defaults for malformed or out-of-range values", () => {
    expect(parseStored("not json")).toEqual({});
    expect(parseStored(null)).toEqual({});
    const parsed = parseStored(
      JSON.stringify({
        script: 42,
        settings: { speed: 9999, fontSize: -5, theme: "neon", countdown: 7 },
      }),
    );
    expect(parsed.script).toBeUndefined();
    expect(parsed.settings?.speed).toBe(300);
    expect(parsed.settings?.fontSize).toBe(20);
    expect(parsed.settings?.theme).toBe(DEFAULT_SETTINGS.theme);
    expect(parsed.settings?.countdown).toBe(DEFAULT_SETTINGS.countdown);
  });
  it("clamps", () => {
    expect(clamp(5, 1, 3)).toBe(3);
    expect(clamp(-1, 1, 3)).toBe(1);
  });
});
