/**
 * The card and its plot in the card's own pixels. The motion model works in
 * the recipe's pixels (a 1728 px wide plot), so `R_TO_PX` turns a recipe
 * distance into a distance on this narrower plot and the flow keeps the same
 * share of the width per frame.
 */
export const CARD_W = 960;
export const CARD_H = 552;
export const PAD = 44;

export const PX = PAD;
export const PY = 236;
export const PW = CARD_W - PAD * 2;
export const PH = 272;

/** The recipe's plot width, in its own pixels. */
export const RECIPE_PW = 1728;
export const R_TO_PX = PW / RECIPE_PW;

/** The write head sits at 86% of the plot width, as in the recipe. */
export const HEAD_R = Math.round(RECIPE_PW * 0.86);
export const HEAD = HEAD_R * R_TO_PX;

/** How far above the plot a value that breaks the axis can climb, in px. */
export const MAX_OVER = 150;

/** A value's y on the plot for an axis that tops out at `range`, softly held under the card top when it breaks out. */
export function yOf(value: number, range: number): number {
  const y = PH - (value / range) * PH;
  if (y >= 0) return y;
  return -MAX_OVER * (1 - Math.exp(y / MAX_OVER));
}
