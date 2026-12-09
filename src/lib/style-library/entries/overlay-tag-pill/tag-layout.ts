/**
 * Which tags show and where each chip comes to rest, with no drawing in it.
 * Widths are estimates kept a little wide, so chips never touch.
 */

export const MAX_TAGS = 3;
const MAX_CHARS = 22;
export const FONT_SIZE = 68;
/** Inter Bold at slight negative tracking: glyph widths in ems, kept a little wide. */
const NARROW = /[ .,'il1|!jtf]/;
const WIDE = /[#@%&mwMW]/;
const CAPS = /[A-Z0-9$]/;
const charEm = (ch: string): number =>
  NARROW.test(ch) ? 0.32 : WIDE.test(ch) ? 0.86 : CAPS.test(ch) ? 0.66 : 0.6;
/** Chip padding in ems: the left side holds the dot. */
export const PAD = { left: 0.4, dot: 0.3, dotGap: 0.24, right: 0.5, y: 0.3 };
export const CHIP_H = FONT_SIZE * (1.15 + 2 * PAD.y);
const GAP_X = 24;
const GAP_Y = 24;
const ROW_MAX = 980;

/** One tag per line, trimmed, at most three, each cut to 22 characters. */
export function parseTags(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim().slice(0, MAX_CHARS).trim())
    .filter(Boolean)
    .slice(0, MAX_TAGS);
}

/** Estimated width of the words alone. */
export const textWidth = (text: string): number =>
  [...text].reduce((w, ch) => w + charEm(ch), 0) * FONT_SIZE;

/** The padding either side of the words once the chip is full, in px. */
export const padLeft = (): number =>
  (PAD.left + PAD.dot + PAD.dotGap) * FONT_SIZE;
export const padRight = (): number => PAD.right * FONT_SIZE;

export const chipWidth = (text: string): number =>
  textWidth(text) + padLeft() + padRight();

export interface ChipSpot {
  /** Left edge of the words, so the words land where the typed text was. */
  textLeft: number;
  /** Middle of the chip, up and down, from the block's centre line. */
  y: number;
}

/**
 * Chips packed into centred rows no wider than 980 px, the rows stacked
 * around the centre line.
 */
export function restingSpots(tags: string[]): ChipSpot[] {
  const rows: number[][] = [];
  let width = 0;
  tags.forEach((tag, i) => {
    const w = chipWidth(tag);
    const row = rows[rows.length - 1];
    if (row && width + GAP_X + w <= ROW_MAX) {
      row.push(i);
      width += GAP_X + w;
    } else {
      rows.push([i]);
      width = w;
    }
  });
  const spots: ChipSpot[] = [];
  const height = rows.length * CHIP_H + (rows.length - 1) * GAP_Y;
  rows.forEach((row, r) => {
    const rowW =
      row.reduce((sum, i) => sum + chipWidth(tags[i]), 0) +
      (row.length - 1) * GAP_X;
    let x = 540 - rowW / 2;
    const y = -height / 2 + CHIP_H / 2 + r * (CHIP_H + GAP_Y);
    for (const i of row) {
      spots[i] = { textLeft: x + padLeft(), y };
      x += chipWidth(tags[i]) + GAP_X;
    }
  });
  return spots;
}

/** Where the first tag is typed: its words centred on the frame, on the centre line. */
export const typingSpot = (tag: string): ChipSpot => ({
  textLeft: 540 - textWidth(tag) / 2,
  y: 0,
});
