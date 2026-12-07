/**
 * Which segment the thumb starts on and every press that moves it. The thumb
 * only ever moves one segment per press, because a slide across two segments
 * in 8 frames is too fast to read where it stopped.
 */

export const MAX_SEGMENTS = 3;

/** The first click, in frames at 30 fps. */
export const FIRST_CLICK = 48;
/** Frames between one click and the next when there is a second press. */
export const CLICK_GAP = 40;
/** The thumb starts sliding this long after the click, and slides for SLIDE_FRAMES. */
export const SLIDE_DELAY = 4;
export const SLIDE_FRAMES = 8;

export interface Press {
  from: number;
  to: number;
  /** The frame the pointer goes down. */
  click: number;
  /** The frames the thumb slides between. */
  slideStart: number;
  slideEnd: number;
}

export interface TogglePlan {
  count: number;
  start: number;
  presses: Press[];
}

/** One option per line, empty lines dropped, at most three. */
export function parseSegments(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_SEGMENTS);
}

/**
 * Starts on the first segment and steps right to the one it ends on. If it
 * ends on the first, it starts on the second and steps back once.
 */
export function planPresses(count: number, endsOn: number): TogglePlan {
  if (count < 2) return { count, start: 0, presses: [] };
  const end = Math.min(count, Math.max(1, Math.round(endsOn))) - 1;
  const start = end === 0 ? 1 : 0;
  const dir = end > start ? 1 : -1;
  const presses: Press[] = [];
  for (let at = start; at !== end; at += dir) {
    const click = FIRST_CLICK + presses.length * CLICK_GAP;
    presses.push({
      from: at,
      to: at + dir,
      click,
      slideStart: click + SLIDE_DELAY,
      slideEnd: click + SLIDE_DELAY + SLIDE_FRAMES,
    });
  }
  return { count, start, presses };
}

/** The frame the last slide lands, or the first click if nothing moves. */
export const lastLanding = (plan: TogglePlan): number =>
  plan.presses.at(-1)?.slideEnd ?? FIRST_CLICK;
