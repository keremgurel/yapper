/**
 * When everything happens, in frames at 30 fps, for a list of `count` rows.
 * The recipe ticks three boxes at 14, 24 and 34, lifts the rows at 56, 62
 * and 68 and lets each lift take 4 frames before it flies. More rows keep
 * the same gaps, so five rows simply run 20 frames longer.
 */
export const FPS = 30;
export const TICK_FIRST = 14;
export const TICK_GAP = 10;
/** From the last tick to the first lift: the recipe's 34 to 56. */
export const TICK_TO_LIFT = 22;
export const LIFT_GAP = 6;
/** Frames a row spends lifting (2% bigger, deeper shadow) before it flies. */
export const LIFT_FRAMES = 4;
/** After takeoff the spring has passed its peak and the card squashes. */
export const LAND_AFTER = 22;
/** After takeoff the card counts as on the board. */
export const PINNED_AFTER = 30;

export interface ChecklistTimeline {
  tickAt: number[];
  liftAt: number[];
  /** The frame each row leaves the list (its lift is over). */
  flyAt: number[];
  /** The frame the count above the board rises. */
  countAt: number;
  /** The frame the last card is pinned, after which everything holds. */
  settledAt: number;
}

export function checklistTimeline(count: number): ChecklistTimeline {
  const tickAt = Array.from(
    { length: count },
    (_, i) => TICK_FIRST + TICK_GAP * i,
  );
  const lastTick = tickAt[count - 1] ?? TICK_FIRST;
  const liftAt = tickAt.map((_, i) => lastTick + TICK_TO_LIFT + LIFT_GAP * i);
  const flyAt = liftAt.map((at) => at + LIFT_FRAMES);
  return {
    tickAt,
    liftAt,
    flyAt,
    countAt: (flyAt[0] ?? 0) + PINNED_AFTER,
    settledAt: (flyAt[count - 1] ?? 0) + PINNED_AFTER,
  };
}

/** How many cards are on the board at `frame`. */
export const pinnedCount = (
  frame: number,
  timeline: ChecklistTimeline,
): number => timeline.flyAt.filter((at) => frame >= at + PINNED_AFTER).length;
