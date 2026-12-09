import { clamp01, cubicBezier, ramp } from "../../runtime/easing";

/**
 * The rack focus, as plain functions of the block's clock in seconds. Every
 * word starts oversized, soft and see-through and pulls into focus at its
 * own size. Size lands first and focus a beat later, the way a lens finds
 * the subject and then sharpens on it.
 */

/** The first word sits huge and soft this long before it starts to pull. */
export const LEAD_HANG_S = 0.2;
export const LEAD_PULL_S = 0.72;
/** Focus clears a little faster than the size lands, so the word is never small and soft for long. */
const LEAD_FOCUS_S = 0.56;
/** Focus trails the size by this much, so the word lands a little soft and then sharpens. */
const FOCUS_LAG_S = 0.08;
/** On-screen blur at the start, in design pixels. */
const LEAD_BLUR_PX = 30;
/** While it hangs the first word keeps creeping closer by this share. */
const LEAD_CREEP = 0.04;

export const WORD_START_S = 0.62;
export const WORD_STAGGER_S = 0.13;
export const WORD_PULL_S = 0.62;
export const WORD_SCALE = 1.75;
const WORD_BLUR_PX = 18;

/** Long expo-like landing: most of the pull happens early, the last of it is slow. */
const pullEase = cubicBezier(0.16, 1, 0.3, 1);
/** Focus eases in and out, so it does not snap sharp at the end. */
const focusEase = cubicBezier(0.45, 0, 0.2, 1);

export interface WordFocus {
  scale: number;
  /** 1 at the start of the pull, 0 in its slot. Only the first word travels. */
  travel: number;
  blur: number;
  opacity: number;
}

/** The first word: in the middle of the frame, huge and soft, then into its slot. */
export function leadFocus(time: number, startScale: number): WordFocus {
  const pull = ramp(time, LEAD_HANG_S, LEAD_PULL_S, pullEase);
  const creep = 1 + LEAD_CREEP * ramp(time, 0, LEAD_HANG_S + 0.1, clamp01);
  const focus = ramp(time, LEAD_HANG_S + FOCUS_LAG_S, LEAD_FOCUS_S, focusEase);
  return {
    scale: startScale * creep + (1 - startScale * creep) * pull,
    travel: 1 - pull,
    blur: LEAD_BLUR_PX * (1 - focus),
    opacity: ramp(time, 0, 0.12, clamp01) * (0.62 + 0.38 * focus),
  };
}

/** When word `index` (1 and up, in reading order) starts its pull. */
export const wordStart = (index: number): number =>
  WORD_START_S + (index - 1) * WORD_STAGGER_S;

/** Every word after the first: from oversized and soft to sharp, in its own slot. */
export function wordFocus(time: number, index: number): WordFocus {
  const start = wordStart(index);
  const pull = ramp(time, start, WORD_PULL_S, pullEase);
  const focus = ramp(time, start + FOCUS_LAG_S * 0.6, WORD_PULL_S, focusEase);
  return {
    scale: WORD_SCALE + (1 - WORD_SCALE) * pull,
    travel: 0,
    blur: WORD_BLUR_PX * (1 - focus),
    opacity:
      ramp(time, start, WORD_PULL_S * 0.45, clamp01) * (0.5 + 0.5 * focus),
  };
}

/** The moment the last of `count` words is sharp. */
export const settledAt = (count: number): number =>
  count <= 1
    ? LEAD_HANG_S + LEAD_PULL_S
    : wordStart(count - 1) + FOCUS_LAG_S * 0.6 + WORD_PULL_S;
