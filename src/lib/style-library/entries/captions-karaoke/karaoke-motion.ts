import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  ramp,
} from "../../runtime/easing";

/** The recipe is tuned in frames at 30 fps. */
const RECIPE_FPS = 30;
/** Half the soft leading edge of the fill, in percent of the word's width. */
export const FEATHER = 4;
/** How long a said word takes to settle from the lit colour to the spoken one. */
export const SETTLE_S = 10 / RECIPE_FPS;
/** How long the reading line takes to tuck away once the word is done. */
export const RETRACT_S = 6 / RECIPE_FPS;
/** The recipe's swift curve, for the reading line tucking away. */
const easeSwift = cubicBezier(0.4, 0, 0.2, 1);

interface Spoken {
  start: number;
  end: number;
}

/** How far the fill has swept across a word: linear over its spoken time, held once said. */
export const fillProgress = (time: number, word: Spoken): number =>
  clamp01((time - word.start) / Math.max(1e-6, word.end - word.start));

/** A left-to-right mask with a soft edge, fully hidden at 0 and fully shown at 1. */
export function fillMask(progress: number): string {
  const edge = progress * (100 + FEATHER * 2) - FEATHER;
  return `linear-gradient(90deg, #000 ${(edge - FEATHER).toFixed(2)}%, transparent ${(edge + FEATHER).toFixed(2)}%)`;
}

/** 0 while the word is said, rising to 1 as it settles to the spoken colour. */
export const settleProgress = (time: number, word: Spoken): number =>
  ramp(time, word.end, SETTLE_S, easeOutSettle);

/**
 * Where the reading line sits under a word, in percent of its width, or null
 * when there is none. Its right end follows the fill; once the word is said
 * its left end chases the right until it is gone.
 */
export function readingLine(
  time: number,
  word: Spoken,
): { left: number; width: number } | null {
  if (time < word.start) return null;
  const retract = ramp(time, word.end, RETRACT_S, easeSwift);
  if (retract >= 1) return null;
  const p = fillProgress(time, word);
  return { left: retract * p * 100, width: Math.max(0, p - retract * p) * 100 };
}

const channels = (hex: string) =>
  [0, 1, 2].map((i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16));

/** Two `#RRGGBB` colours mixed, `k` of the way from `a` to `b`. */
export function mixHex(a: string, b: string, k: number): string {
  const from = channels(a);
  const to = channels(b);
  const mixed = from.map((v, i) => Math.round(v + (to[i] - v) * clamp01(k)));
  return `rgb(${mixed.join(",")})`;
}
