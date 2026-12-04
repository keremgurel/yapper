import { describe, expect, it } from "vitest";
import {
  fillMask,
  fillProgress,
  mixHex,
  readingLine,
  RETRACT_S,
  settleProgress,
  SETTLE_S,
} from "./karaoke-motion";

const word = { start: 1, end: 2 };

describe("karaoke fill", () => {
  it("sweeps linearly over the word's own spoken time and holds once said", () => {
    expect(fillProgress(0.5, word)).toBe(0);
    expect(fillProgress(1.25, word)).toBeCloseTo(0.25);
    expect(fillProgress(1.5, word)).toBeCloseTo(0.5);
    expect(fillProgress(5, word)).toBe(1);
  });

  it("hides the word fully at 0 and shows it fully at 1, with a soft edge", () => {
    expect(fillMask(0)).toContain("#000 -8.00%");
    expect(fillMask(0)).toContain("transparent 0.00%");
    expect(fillMask(1)).toContain("#000 100.00%");
  });

  it("settles to the spoken colour in 10 frames after the word ends", () => {
    expect(settleProgress(1.5, word)).toBe(0);
    expect(settleProgress(2 + SETTLE_S, word)).toBe(1);
    expect(settleProgress(2 + SETTLE_S / 2, word)).toBeGreaterThan(0.5);
  });

  it("grows the reading line with the fill and tucks it away from the left", () => {
    expect(readingLine(0.9, word)).toBeNull();
    expect(readingLine(1.5, word)).toEqual({ left: 0, width: 50 });
    const tucking = readingLine(2 + RETRACT_S / 2, word);
    expect(tucking!.left).toBeGreaterThan(0);
    expect(tucking!.left + tucking!.width).toBeCloseTo(100);
    expect(readingLine(2 + RETRACT_S, word)).toBeNull();
  });

  it("mixes two hex colours", () => {
    expect(mixHex("#000000", "#FFFFFF", 0)).toBe("rgb(0,0,0)");
    expect(mixHex("#000000", "#FFFFFF", 1)).toBe("rgb(255,255,255)");
    expect(mixHex("#FF0000", "#0000FF", 0.5)).toBe("rgb(128,0,128)");
  });
});
