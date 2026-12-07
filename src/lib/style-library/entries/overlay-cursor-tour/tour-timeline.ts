/** The recipe's beat, in frames at 30 fps: 22 frames on the whole page, then 44 per stop. */
export const FPS = 30;
const FIRST_LEG = 22;
const LEG = 44;
/** The pointer reaches its stop and clicks this long after it sets off. */
const CLICK_AFTER = 22;

export interface TourTimeline {
  count: number;
  legStart: (k: number) => number;
  clickAt: (k: number) => number;
  /** When stop `k` hands over to the next, or to the pull back. */
  leaveAt: (k: number) => number;
  /** The pull back to the whole page. */
  backAt: number;
  /** Frames until the tour has settled on the whole page again. */
  endsAt: number;
}

export function tourTimeline(count: number): TourTimeline {
  const legStart = (k: number) => FIRST_LEG + k * LEG;
  const backAt = legStart(count);
  return {
    count,
    legStart,
    clickAt: (k) => legStart(k) + CLICK_AFTER,
    leaveAt: (k) => (k + 1 < count ? legStart(k + 1) : backAt),
    backAt,
    endsAt: backAt + 42,
  };
}
