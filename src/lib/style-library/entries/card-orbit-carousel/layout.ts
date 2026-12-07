/**
 * The ring's measurements on the 1080 x 1920 frame. The recipe's ratios are
 * kept (radius about twice the card width, perspective about three radii)
 * and scaled so the side cards stay about 80 px inside the frame.
 */
export const RADIUS = 480;
export const CARD_W = 240;
export const CARD_H = 316;
export const PERSPECTIVE = 1500;
/** The camera looks down 9 degrees, just enough to see the floor dial. */
export const TILT_DEG = -9;
/** The front card slides out along its own normal by this much. */
export const PUSH_PX = 30;
/** The floor under the cards, below the ring's middle. */
export const FLOOR_PX = CARD_H / 2 + 10;
/** The top of the caption window sits this far under the ring's middle. */
export const CAPTION_BELOW_PX = CARD_H / 2 + 104;
export const CAPTION_ROW_PX = 150;

/** A title size that keeps a card's title to two lines across its face. */
export function cardTitleSize(title: string): number {
  const longestWord = Math.max(...title.split(/\s+/).map((w) => w.length));
  const byWord = 300 / Math.max(1, longestWord);
  const byLength = title.length > 18 ? 26 : 32;
  return Math.round(Math.max(22, Math.min(byLength, byWord)));
}

/** A size for the big name under the ring that fits one line across the frame. */
export function captionTitleSize(title: string): number {
  return Math.round(
    Math.max(40, Math.min(64, 1500 / Math.max(1, title.length))),
  );
}
