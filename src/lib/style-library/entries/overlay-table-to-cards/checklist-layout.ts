/**
 * Where everything sits, in design pixels relative to the panel's top edge.
 * One dark panel the width of the frame holds a dotted board on top and the
 * checklist under it, so the cards fly up a short way and never cross the
 * face.
 */
export const PANEL_X = 40;
export const PANEL_W = 1000;
export const INNER_X = 70;
export const INNER_W = 940;

export const TITLE_TOP = 30;
export const BOARD_TOP = 92;
export const BOARD_H = 236;
export const LIST_LABEL_TOP = 340;
export const ROWS_TOP = 384;
export const ROW_H = 62;
export const ROW_STEP = 72;
const PANEL_PAD_BOTTOM = 30;

export const CARD_H = 196;
const CARD_GAP = 18;
/** The recipe's landing tilts (-2.5, 1.8, -1.2 degrees), carried on for rows four and five. */
const TILTS = [-2.5, 1.8, -1.2, 2.2, -1.6];
/** A little height difference between neighbours, so the board reads as hand placed. */
const DROPS = [0, 16, 4, 20, 8];

export const ROW_RADIUS = 16;
export const CARD_RADIUS = 22;

export const rowTop = (index: number): number => ROWS_TOP + index * ROW_STEP;

export const panelHeight = (count: number): number =>
  rowTop(count - 1) + ROW_H + PANEL_PAD_BOTTOM;

export const cardWidth = (count: number): number =>
  (INNER_W - CARD_GAP * (count - 1)) / count;

/** The card's title size: smaller as more cards share the board. */
export const cardTitleSize = (count: number): number =>
  count <= 3 ? 32 : count === 4 ? 28 : 25;

export interface CardSpot {
  x: number;
  y: number;
  rotateDeg: number;
}

/** Top left corner and tilt of card `index` of `count` on the board. */
export function cardSpot(index: number, count: number): CardSpot {
  const w = cardWidth(count);
  return {
    x: INNER_X + index * (w + CARD_GAP),
    y: BOARD_TOP + 8 + DROPS[index % DROPS.length],
    rotateDeg: TILTS[index % TILTS.length],
  };
}
