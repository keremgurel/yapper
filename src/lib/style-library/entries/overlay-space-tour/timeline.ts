/**
 * When the camera holds and when it flies, in frames at 30 fps. For three
 * cards this is the recipe's own table: holds 0 to 36, 64 to 96 and 128 to
 * 158, flights of 28, 32 and 32 frames, the overview reached at 190 and
 * held to 225. More cards add stops of the same length.
 */
export const FPS = 30;

const FIRST_HOLD = 36;
const FIRST_FLIGHT = 28;
const FLIGHT = 32;
const HOLD = 32;
const LAST_HOLD = 30;
const OVERVIEW_FLIGHT = 32;
const OVERVIEW_HOLD = 35;

export interface TourTimeline {
  /** The frame the camera settles on each card, then on the overview. */
  arrive: number[];
  /** Each flight as [take-off, landing]; the last one goes to the overview. */
  flights: [number, number][];
  /** The frame each card's hold ends, then the end of the overview. */
  holdEnd: number[];
  total: number;
}

/** The recipe's length for `count` cards, in frames. */
export function naturalFrames(count: number): number {
  return timelineFor(count, 0).total;
}

/**
 * The timeline for `count` cards across `totalFrames`. Flights keep their
 * length and longer blocks hold each card longer, as the recipe says to
 * when cards have more to read. Shorter blocks are squeezed evenly.
 */
export function timelineFor(count: number, totalFrames: number): TourTimeline {
  const n = Math.max(1, count);
  const holds: number[] = Array.from({ length: n }, (_, i) =>
    i === 0 ? FIRST_HOLD : i === n - 1 ? LAST_HOLD : HOLD,
  );
  holds.push(OVERVIEW_HOLD);
  const flightLengths = Array.from({ length: n }, (_, i) =>
    i === n - 1 ? OVERVIEW_FLIGHT : i === 0 ? FIRST_FLIGHT : FLIGHT,
  );
  const natural =
    holds.reduce((a, b) => a + b, 0) + flightLengths.reduce((a, b) => a + b, 0);

  let scale = 1;
  if (totalFrames > natural) {
    const extra = (totalFrames - natural) / holds.length;
    for (let i = 0; i < holds.length; i += 1) holds[i] += extra;
  } else if (totalFrames > 0) {
    scale = totalFrames / natural;
  }

  const arrive: number[] = [0];
  const flights: [number, number][] = [];
  const holdEnd: number[] = [];
  let at = 0;
  for (let i = 0; i <= n; i += 1) {
    at += holds[i] * scale;
    holdEnd.push(at);
    if (i === n) break;
    const start = at;
    at += flightLengths[i] * scale;
    flights.push([start, at]);
    arrive.push(at);
  }
  return { arrive, flights, holdEnd, total: at };
}
