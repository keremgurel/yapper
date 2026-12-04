/**
 * Where the two cards and the arc between them sit, in a group 1080 wide
 * whose middle is placed at the block's height. The first card sits upper
 * left, the second lower right, so the arc reads left to right and down.
 */
export interface Point {
  x: number;
  y: number;
}

export interface CardRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const CARD_W = 380;
export const CARD_H = 236;
const MARGIN_X = 75;
const DROP = 360;

export const FROM_CARD: CardRect = { x: MARGIN_X, y: 0, w: CARD_W, h: CARD_H };
export const TO_CARD: CardRect = {
  x: 1080 - MARGIN_X - CARD_W,
  y: DROP,
  w: CARD_W,
  h: CARD_H,
};
export const GROUP_H = DROP + CARD_H;

/**
 * The arc leaves the first card's right edge, rises, and comes down onto the
 * second card's top edge. Its control points keep the recipe's proportions
 * (rise first by 0.57 of the drop, then sweep in), scaled to this distance.
 */
export function arcControlPoints(): [Point, Point, Point, Point] {
  const p0 = { x: FROM_CARD.x + FROM_CARD.w, y: FROM_CARD.y + FROM_CARD.h / 2 };
  const p3 = { x: TO_CARD.x + TO_CARD.w / 2, y: TO_CARD.y };
  const dx = p3.x - p0.x;
  const dy = p3.y - p0.y;
  return [
    p0,
    { x: p0.x + 0.27 * dx, y: p0.y - 0.57 * dy },
    { x: p0.x + 0.73 * dx, y: p0.y + 0.094 * dy },
    p3,
  ];
}

export function bezierAt(
  [p0, p1, p2, p3]: readonly [Point, Point, Point, Point],
  t: number,
): Point {
  const u = 1 - t;
  return {
    x:
      u ** 3 * p0.x +
      3 * u * u * t * p1.x +
      3 * u * t * t * p2.x +
      t ** 3 * p3.x,
    y:
      u ** 3 * p0.y +
      3 * u * u * t * p1.y +
      3 * u * t * t * p2.y +
      t ** 3 * p3.y,
  };
}

/** The recipe samples the curve in 100 steps. */
export const ARC_STEPS = 100;

/** The drawn part of the arc up to `grow`, ending exactly on the head. */
export function arcPoints(grow: number): Point[] {
  const curve = arcControlPoints();
  const count = Math.max(2, Math.ceil(grow * ARC_STEPS) + 1);
  const points = Array.from({ length: count }, (_, i) =>
    bezierAt(curve, Math.min(i / ARC_STEPS, grow)),
  );
  points[points.length - 1] = bezierAt(curve, grow);
  return points;
}

/** The number's size: as big as the recipe's card allows, smaller for long values so they stay on the card. */
export const valueFontSize = (value: string): number =>
  Math.round(Math.min(92, 300 / (0.6 * Math.max(1, value.length))));
