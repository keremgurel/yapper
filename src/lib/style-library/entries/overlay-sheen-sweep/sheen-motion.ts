/**
 * The timeline of the sheen sweep, with no drawing in it. Seconds on the
 * block's clock: the plate lands out of soft focus, the words rise, the chip
 * pops, then a light crosses the glass twice and the glow breathes.
 */
import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
  stagger,
} from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/** The plate's landing spring: quick, with a small settle. */
const PLATE_SPRING = { damping: 16, stiffness: 190 };
/** The chip's pop: bouncier than the plate. */
const CHIP_SPRING = { damping: 11, stiffness: 280 };
const CHIP_AT_S = 0.42;
const WORDS_AT_S = 0.1;
const WORD_GAP_S = 0.06;
const WORD_S = 0.5;
/** The light's two passes: start and length, the second a little quicker. */
export const PASSES = [
  { at: 0.85, length: 1.0 },
  { at: 2.15, length: 0.9 },
] as const;
/** Slow in, fast through the middle, slow out: a light carried across by hand. */
const sweepEase = cubicBezier(0.45, 0, 0.35, 1);
const BREATH_S = 2.6;

export interface PlatePose {
  scale: number;
  blur: number;
  opacity: number;
}

/** The plate lands from 1.22 times its size and 16 px of blur. */
export function platePose(time: number): PlatePose {
  const s = springAt(time, PLATE_SPRING);
  return {
    scale: lerp(1.22, 1, s),
    blur: 16 * (1 - ramp(time, 0, 0.45, easeOutSettle)),
    opacity: ramp(time, 0, 0.18, clamp01),
  };
}

/** Entrance progress of word `index` of `count`, 0..1. */
export const wordProgress = (
  time: number,
  index: number,
  count: number,
): number =>
  ramp(
    time,
    WORDS_AT_S + stagger(index, count, WORD_GAP_S * (count - 1)),
    WORD_S,
  );

/** The chip's scale, 0.6 to 1 with an overshoot, and its fade. */
export function chipPop(time: number): { scale: number; opacity: number } {
  return {
    scale: lerp(0.6, 1, springAt(time - CHIP_AT_S, CHIP_SPRING)),
    opacity: ramp(time, CHIP_AT_S, 0.12, clamp01),
  };
}

/**
 * Where the light is across the plate, as a share of its width from -0.45
 * (off the left) to 1.45 (off the right), or null between passes.
 */
export function sheenAt(time: number): number | null {
  for (const pass of PASSES) {
    const t = (time - pass.at) / pass.length;
    if (t >= 0 && t <= 1) return lerp(-0.45, 1.45, sweepEase(t));
  }
  return null;
}

/** How much of the light is on the plate: 1 while it crosses the middle, 0 off the edges. */
export const sheenOnPlate = (x: number | null): number =>
  x === null ? 0 : clamp01(1 - Math.abs(x - 0.5) / 0.95);

/** The glow behind the plate: a slow breath once the plate has landed, lifted while the light passes. */
export function glowAt(time: number): number {
  const landed = ramp(time, 0.2, 0.6);
  const breath = 0.5 + 0.5 * Math.sin(((time - 0.8) / BREATH_S) * Math.PI * 2);
  return landed * (0.42 + 0.22 * breath + 0.3 * sheenOnPlate(sheenAt(time)));
}

/** A 2% push over the hold so the plate is never frozen. */
export const push = (time: number): number =>
  1 + 0.02 * ramp(time, 0.6, 4, cubicBezier(0.4, 0, 0.2, 1));
