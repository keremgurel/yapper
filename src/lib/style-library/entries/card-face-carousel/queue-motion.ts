import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";

/** Focus falls off fast either side of the bracket, so two faces are never both big. */
const focusEase = cubicBezier(0.45, 0, 0.25, 1);
import { springAt } from "../../runtime/spring";

/**
 * The queue's timeline, with no drawing in it. `q` is the slot sitting in
 * the bracket: 0 means the first person is in focus, 1.5 means the queue is
 * halfway between the second and third. Each step is a spring with a small
 * overshoot, so a face pops into the bracket instead of sliding in.
 */
const STEP = { damping: 17, stiffness: 190 } as const;
const FIRST_AT = 0.12;
/** Time left at the end for the last quote to be read. */
const LAST_HOLD_S = 1.7;

/** When each person arrives in the bracket, spread evenly over the clip. */
export function arrivals(count: number, durationS: number): number[] {
  if (count <= 0) return [];
  const span = Math.max(0, durationS - LAST_HOLD_S - FIRST_AT);
  const gap = count > 1 ? span / (count - 1) : 0;
  return Array.from({ length: count }, (_, i) => FIRST_AT + gap * i);
}

/** The slot in the bracket at `time`: starts one slot short, gains one per arrival. */
export function queueAt(time: number, at: readonly number[]): number {
  return at.reduce((q, start) => q + springAt(time - start, STEP), -1);
}

export interface FacePose {
  /** Pixels from the bracket's middle, up is negative. */
  y: number;
  scale: number;
  blur: number;
  opacity: number;
  /** 1 in the bracket, 0 a slot or more away. */
  focus: number;
}

export const SLOT_PX = 236;

/** Face `index` when the queue reads `q`. */
export function facePose(index: number, q: number): FacePose {
  const offset = index - q;
  const focus = focusEase(clamp01(1 - Math.abs(offset) * 1.5));
  // Faces more than a slot and a half away fade out, so the queue has no hard end.
  const edge = clamp01(1.9 - Math.abs(offset));
  return {
    y: offset * SLOT_PX,
    scale: lerp(0.5, 1, focus),
    blur: 7 * (1 - focus),
    opacity: lerp(0.42, 1, focus) * edge,
    focus,
  };
}

/** How open the bracket is: it widens while the queue moves and snaps shut as a face lands. */
export function bracketOpen(time: number, at: readonly number[]): number {
  return at.reduce(
    (open, start) =>
      Math.max(
        open,
        ramp(time, start - 0.04, 0.12, clamp01) *
          (1 - ramp(time, start + 0.14, 0.42, easeOutSettle)),
      ),
    0,
  );
}

export interface QuoteShown {
  opacity: number;
  rise: number;
  blur: number;
}

/** Person `index`'s words: rise out of blur once the face lands, lift away as the next one starts. */
export function quoteShown(
  time: number,
  index: number,
  at: readonly number[],
): QuoteShown {
  const enter = ramp(time, at[index] + 0.16, 0.55, easeOutSettle);
  const next = at[index + 1];
  const leave =
    next === undefined ? 0 : ramp(time, next - 0.08, 0.22, (t) => t * t);
  return {
    opacity: clamp01(enter * 1.3) * (1 - leave),
    rise: 30 * (1 - enter) - 30 * leave,
    blur: 12 * (1 - enter) + 10 * leave,
  };
}

/** The whole block coming up at the start. */
export const blockShown = (time: number): number =>
  ramp(time, 0, 0.35, easeOutSettle);
