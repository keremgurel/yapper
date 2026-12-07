import { cubicBezier, easeOutSettle, lerp, ramp } from "../../runtime/easing";
import { EASE_SMOOTH } from "./camera";
import type { TourTimeline } from "./timeline";

/**
 * How a card's words come in, in frames. Plain: the title rises letter by
 * letter from under its line a beat before the camera lands, once per card.
 * Skimmed: each part hangs above the card and drops onto it, top part first.
 */

/** Falling speeds up and lands softly, so it reads as weight, not a balloon. */
const FALL = cubicBezier(0.55, 0, 0.8, 1);
/** How high a skimmed part hangs over the card face, in px. */
export const HOVER_PX = 150;
const FALL_FRAMES = 18;
const DROP_WINDOW = 26;

/** Progress bar, number, title, detail: the parts of a card that drop in. */
export const PART_COUNT = 4;

export interface CardReveal {
  /** 0..1 for the number, the detail, and the bar of this card's hold. */
  number: number;
  detail: number;
  hold: number;
  /** The frame the title's first letter starts to rise. */
  titleAt: number;
  /** 0..1 once every card has been seen: the outline each one lights up with. */
  lit: number;
}

/** The frame card `index` starts to show its words. */
const revealAt = (index: number, timeline: TourTimeline) =>
  timeline.arrive[index] - (index === 0 ? -2 : 8);

export function cardReveal(
  frame: number,
  index: number,
  timeline: TourTimeline,
): CardReveal {
  const arrive = timeline.arrive[index];
  const at = revealAt(index, timeline);
  const overviewAt = timeline.arrive[timeline.arrive.length - 1];
  return {
    number: ramp(frame, at - 4, 26, easeOutSettle),
    detail: ramp(frame, at + 8, 18, easeOutSettle),
    hold: ramp(frame, arrive, timeline.holdEnd[index] - arrive, EASE_SMOOTH),
    titleAt: at,
    lit: ramp(frame, overviewAt - 10 + index * 4, 16, easeOutSettle),
  };
}

/** One letter of a title rising from under its line. */
export const letterRise = (frame: number, titleAt: number, k: number) =>
  ramp(frame, titleAt + k * 1.8, 20, easeOutSettle);

export interface HoverPart {
  /** Height above the card face in px, 0 once landed. */
  height: number;
  /** 0..1, how visible the part is while it hangs before the drop. */
  shown: number;
}

/**
 * Part `part` of card `index` on a skimmed arrival. Parts start their fall
 * between 20% and 85% of one window, so the drops overlap instead of
 * waiting on each other.
 */
export function hoverPart(
  frame: number,
  index: number,
  part: number,
  timeline: TourTimeline,
): HoverPart {
  const start = index === 0 ? 4 : timeline.arrive[index] - 10;
  const offset = lerp(0.2, 0.85, part / (PART_COUNT - 1)) * DROP_WINDOW;
  const fall = ramp(frame, start + offset, FALL_FRAMES, FALL);
  const shown = index === 0 ? 1 : ramp(frame, start - 22, 14, easeOutSettle);
  return { height: HOVER_PX * (1 - fall), shown };
}
