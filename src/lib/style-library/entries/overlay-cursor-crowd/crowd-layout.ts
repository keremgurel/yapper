import { DESIGN_FRAME } from "../../runtime/design-frame";

export type Point = [number, number];

/** The card the typed line lands on, in design-frame pixels. */
export const CARD = { width: 840, height: 288, pad: 40, row: 48, gap: 22 };
export const TITLE_SIZE = 64;
const MARGIN = 70;

export interface CardRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** One watcher's three places: off the edge, where it drifts, where it gathers. */
export interface WatcherPlaces {
  from: Point;
  home: Point;
  gather: Point;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/** The card centred on the spot, kept inside the frame's margins. */
export function cardRect(
  spot: { x: number; y: number },
  heightBias: number,
): CardRect {
  const { width: W, height: H } = DESIGN_FRAME;
  const cx = clamp(
    (spot.x / 100) * W,
    MARGIN + CARD.width / 2,
    W - MARGIN - CARD.width / 2,
  );
  const cy = clamp(
    (spot.y / 100) * H + heightBias,
    140 + CARD.height / 2,
    H - 160 - CARD.height / 2,
  );
  return {
    left: cx - CARD.width / 2,
    top: cy - CARD.height / 2,
    right: cx + CARD.width / 2,
    bottom: cy + CARD.height / 2,
  };
}

/** Where the typed line starts: the first insertion point on the card. */
export const titleAnchor = (card: CardRect): Point => [
  card.left + CARD.pad,
  card.top + CARD.pad + CARD.row + CARD.gap,
];

/** Keeps a cursor tip where its arrow and name tag stay on screen. */
const keepOn = ([x, y]: Point): Point => [
  clamp(x, 30, DESIGN_FRAME.width - 230),
  clamp(y, 60, DESIGN_FRAME.height - 130),
];

/**
 * The four watchers, in arrival order. They drift in a wide ring around the
 * card, two above it and two below, and gather close to it: above the card's
 * top edge and under its bottom edge, never on the typed line.
 */
export function watcherPlaces(card: CardRect): WatcherPlaces[] {
  const { left: L, top: T, right: R, bottom: B } = card;
  const W = DESIGN_FRAME.width;
  const homes: Point[] = [
    [90, T - 210],
    [R - 200, T - 190],
    [70, B + 120],
    [R - 180, B + 140],
  ];
  const gathers: Point[] = [
    [L + 60, T - 112],
    [R - 240, T - 124],
    [L + 150, B + 18],
    [R - 260, B + 26],
  ];
  const froms: Point[] = [
    [-180, T - 130],
    [W + 180, T - 250],
    [-180, B + 240],
    [W + 180, B + 280],
  ];
  return homes.map((home, i) => ({
    from: froms[i],
    home: keepOn(home),
    gather: keepOn(gathers[i]),
  }));
}

/** The typist flies up from below the frame, under the card. */
export const typistFrom = (card: CardRect): Point => [
  card.left + CARD.width * 0.62,
  DESIGN_FRAME.height + 200,
];
