import { clamp01, cubicBezier, ramp } from "../../runtime/easing";

/**
 * The words arriving and the stressed word's weight pumping, as plain
 * functions of the block's clock in seconds.
 */

const WORD_STAGGER_S = 0.06;
const WORD_IN_S = 0.42;
const WORD_RISE_PX = 18;
const WORD_BLUR_PX = 10;

/** Three beats at 150 bpm. The last one stays heavy. */
export const BEATS_S = [0.66, 1.06, 1.46] as const;
const ATTACK_S = 0.07;
const DECAY_S = 0.24;
/** Between pumps the word falls back this far, not all the way to thin. */
const FLOOR = 0.12;
export const THIN = 250;
export const HEAVY = 900;
/** The word swells by this much on each hit. */
const KICK = 0.08;
const KICK_DECAY_S = 0.22;

const inEase = cubicBezier(0.22, 1, 0.36, 1);
const attackEase = cubicBezier(0.2, 0.9, 0.3, 1);
const decayEase = cubicBezier(0.45, 0, 0.55, 1);

/** Word `index`'s way in: progress for the shared rise, fade and focus. */
export function wordIn(time: number, index: number) {
  const p = ramp(time, index * WORD_STAGGER_S, WORD_IN_S, inEase);
  return {
    opacity: clamp01(p * 1.4),
    rise: (1 - p) * WORD_RISE_PX,
    blur: (1 - p) * WORD_BLUR_PX,
  };
}

/** How hard the word is stressed, 0 thin to 1 heavy. */
export function stress(time: number): number {
  let level = 0;
  BEATS_S.forEach((beat, k) => {
    const hit = ramp(time, beat, ATTACK_S, attackEase);
    const last = k === BEATS_S.length - 1;
    const fall = last
      ? 0
      : (1 - FLOOR) * ramp(time, beat + ATTACK_S, DECAY_S, decayEase);
    level = Math.max(level, hit * (1 - fall));
  });
  return level;
}

/** The variable font weight for the stressed word at `time`. */
export const pumpWeight = (time: number): number =>
  THIN + (HEAVY - THIN) * stress(time);

/** A short swell on every hit that dies away; none once the word holds. */
export function pumpScale(time: number): number {
  let kick = 0;
  for (const beat of BEATS_S) {
    const up = ramp(time, beat, ATTACK_S, attackEase);
    const down = ramp(time, beat + ATTACK_S, KICK_DECAY_S, decayEase);
    kick = Math.max(kick, up * (1 - down));
  }
  return 1 + KICK * kick;
}
