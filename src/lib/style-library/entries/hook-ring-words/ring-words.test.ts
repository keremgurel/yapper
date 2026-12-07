import { describe, expect, it } from "vitest";
import { fitWordSize, parseRelayWords, WORD_SIZE } from "./parse-words";
import {
  chromeStages,
  envelope,
  fillWipe,
  SLOTS,
  wordLook,
} from "./relay-motion";
import { cometSegments, linkedRings, spinRing } from "./ring-geometry";

describe("ring words", () => {
  it("takes three words, skips blank lines and ignores extras", () => {
    expect(parseRelayWords(" Faster\n\nCheaper\nYours\nMore")).toEqual([
      "Faster",
      "Cheaper",
      "Yours",
    ]);
  });

  it("shrinks the type only for long words", () => {
    expect(fitWordSize(["Fast", "Cheap", "Yours"])).toBe(WORD_SIZE);
    expect(fitWordSize(["Unbelievably", "a", "b"])).toBeLessThan(WORD_SIZE);
  });

  it("hands each word over with a 6 frame overlap", () => {
    expect((SLOTS[0].outF ?? 0) + 10 - SLOTS[1].inF).toBe(6);
    expect(envelope(60, SLOTS[0]).alive).toBe(true);
    expect(envelope(62, SLOTS[0]).alive).toBe(false);
    expect(envelope(58, SLOTS[1]).alive).toBe(true);
  });

  it("pushes a word in from 1.06 and out to 0.86", () => {
    expect(wordLook(2, SLOTS[0]).scale).toBeCloseTo(1.06);
    expect(wordLook(40, SLOTS[0]).scale).toBeCloseTo(1);
    expect(wordLook(62, SLOTS[0]).scale).toBeCloseTo(0.86);
    expect(wordLook(200, SLOTS[2]).opacity).toBe(1);
  });

  it("wipes the fill in after the outline", () => {
    expect(fillWipe(11, SLOTS[0]).progress).toBe(0);
    expect(fillWipe(30, SLOTS[0]).progress).toBe(1);
  });

  it("settles the last word to clean colour", () => {
    expect(chromeStages(118).chrome).toBe(0);
    expect(chromeStages(160).white).toBe(1);
  });

  it("brakes the ring and runs the comet much faster", () => {
    const a = spinRing(40);
    const b = spinRing(41);
    expect(a.scale).toBe(1);
    expect(b.head - a.head).toBeGreaterThan(8 * (b.spin - a.spin));
    expect(spinRing(0).scale).toBeCloseTo(0.4);
    expect(cometSegments(0)).toHaveLength(16);
  });

  it("draws the rings in turn, then closes them and lights the rivets", () => {
    const early = linkedRings(70, SLOTS[1].outF);
    expect(early.rings[0].trim).toBeGreaterThan(early.rings[2].trim);
    const locked = linkedRings(110, SLOTS[1].outF);
    expect(locked.gap).toBeLessThan(linkedRings(90, SLOTS[1].outF).gap);
    expect(locked.rivets.every((r) => r.on > 0.9)).toBe(true);
  });
});
