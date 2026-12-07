/** Where the row of cards sits across the 1080 wide frame. */
const FRAME_W = 1080;
const MARGIN = 64;
const MAX_CARD_W = 380;

export interface RowLayout {
  cardW: number;
  cardH: number;
  gap: number;
  /** Left edge of each card, in frame pixels. */
  lefts: number[];
}

/** Cards share the width between the margins; two cards stop at 380 px wide so they stay cards, not panels. */
export function rowLayout(count: number): RowLayout {
  const gap = count >= 4 ? 18 : 26;
  const room = FRAME_W - 2 * MARGIN - gap * (count - 1);
  const cardW = Math.min(MAX_CARD_W, Math.floor(room / Math.max(1, count)));
  const cardH = Math.round(Math.min(460, Math.max(380, cardW * 1.3)));
  const total = cardW * count + gap * (count - 1);
  const x0 = (FRAME_W - total) / 2;
  return {
    cardW,
    cardH,
    gap,
    lefts: Array.from({ length: count }, (_, i) => x0 + i * (cardW + gap)),
  };
}
