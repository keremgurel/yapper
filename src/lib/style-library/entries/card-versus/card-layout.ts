/** The two cards' size and the one title size both share, with no drawing in it. */

export const CARD_W = 470;
export const CARD_GAP = 40;
export const PAD = 40;
/** The side of each card toward the badge keeps clear of it. */
export const SEAM_PAD = 92;
const INNER = CARD_W - PAD - SEAM_PAD;
const MAX_TITLE = 70;
const MIN_TITLE = 44;
/** Inter Extra Bold at tight tracking: glyph widths in ems, kept a little wide. */
const charEm = (ch: string): number =>
  /[ .,'il1|!jtf]/.test(ch)
    ? 0.3
    : /[mwMW%&]/.test(ch)
      ? 0.86
      : /[A-Z0-9$]/.test(ch)
        ? 0.66
        : 0.58;

export const textEm = (text: string): number =>
  [...text].reduce((sum, ch) => sum + charEm(ch), 0);

/**
 * The size for one title: as big as its longest word allows, up to 70 px.
 * Longer titles wrap onto a second line rather than shrink.
 */
export function titleSize(title: string): number {
  const longest = Math.max(...title.split(/\s+/).map(textEm), 1e-6);
  return Math.max(MIN_TITLE, Math.min(MAX_TITLE, INNER / longest));
}

/** Both titles at the smaller of their two sizes, so the cards match. */
export const sharedTitleSize = (a: string, b: string): number =>
  Math.round(Math.min(titleSize(a), titleSize(b)));
