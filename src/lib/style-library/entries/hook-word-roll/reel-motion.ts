/**
 * The timing and look of the word roll, with no drawing in it. The card runs
 * 150 frames at 30 fps; its normalised beats are kept here as seconds.
 */
import { clamp01 } from "../../runtime/easing";

/** The first roll starts 0.16 of the way in, about 0.8 s. */
export const FIRST_STEP_S = 0.8;
/** Rolls start 0.2 apart, about 1 s: 0.55 s rolling, 0.45 s still to read. */
export const STEP_GAP_S = 1;
/** Each roll takes 0.11 of the piece, about 16 frames. */
export const ROLL_S = 0.55;
/** A short clip squeezes the gaps, never below this, or the words cannot be read. */
export const MIN_GAP_S = 0.75;
/** The last word holds about 40 frames before the group fades. */
export const HOLD_S = 1.3;
/** The group fades out over the card's 0.9 to 0.985 window. */
export const EXIT_S = 0.42;
/** A plain fade in, with no movement, so the start of the sentence stays put. */
export const ENTER_S = 0.2;

const outQuint = (t: number) => 1 - (1 - t) ** 5;
const outBack = (t: number, s = 1.70158) =>
  1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;

/** Seven parts fast-then-very-slow, three parts small overshoot. */
export const rollEase = (u: number): number =>
  0.7 * outQuint(u) + 0.3 * outBack(u);

/** When each roll starts. One roll fewer than there are words. */
export function stepStarts(stepCount: number, durationS: number): number[] {
  if (stepCount <= 0) return [];
  const room = durationS - FIRST_STEP_S - ROLL_S - HOLD_S - EXIT_S;
  const gap =
    stepCount === 1
      ? STEP_GAP_S
      : Math.min(STEP_GAP_S, Math.max(MIN_GAP_S, room / (stepCount - 1)));
  return Array.from({ length: stepCount }, (_, k) => FIRST_STEP_S + k * gap);
}

/** Where the reel is, in rows: 0 on the first word, 1 on the second. Rolls never overlap, so they add. */
export const reelAt = (time: number, starts: readonly number[]): number =>
  starts.reduce((p, s) => p + rollEase(clamp01((time - s) / ROLL_S)), 0);

/** How many rows the reel moves in one frame around `time`. */
export const reelSpeed = (
  time: number,
  starts: readonly number[],
  fps: number,
): number =>
  Math.abs(reelAt(time + 0.5 / fps, starts) - reelAt(time - 0.5 / fps, starts));

/** The card measures blur on 30 px type with 44 px rows. */
export const CARD_TYPE = 30;
const CARD_ROW = 44;

/** Extra vertical blur while the reel turns, up to 4 px on card type; 0 at rest. */
export const motionBlur = (speed: number): number =>
  Math.min(4, speed * CARD_ROW * 0.22);

export interface RowLook {
  /** Vertical blur on card type, before scaling to the real size. */
  blur: number;
  opacity: number;
  /** Rows away from the middle are flattened, as on a drum. */
  squash: number;
  /** 0 grey, 1 fully the accent. */
  tint: number;
}

/** How a word looks `d` rows from the middle of the window. */
export function rowLook(d: number, motion: number): RowLook {
  const near = d < 1;
  return {
    blur: (near ? 3 * d : 3 + 2 * Math.min(d - 1, 1)) + motion,
    opacity: near ? 1 - 0.65 * d : Math.max(0.1, 0.35 - 0.23 * (d - 1)),
    squash: 1 - 0.14 * Math.min(1, d / 1.4),
    tint: clamp01(1 - 2.4 * d),
  };
}

/** Two `#RRGGBB` colours mixed, `k` of the way from `a` to `b`. */
export function mixHex(a: string, b: string, k: number): string {
  const t = clamp01(k);
  const ch = (hex: string, i: number) =>
    parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const c = [0, 1, 2].map((i) =>
    Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t),
  );
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
