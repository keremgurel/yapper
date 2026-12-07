/**
 * Sizes for the sentence, in the recipe's own units (a 48 px pill on a 480
 * wide page) multiplied by one scale that fits the 1080 frame.
 */

export const MARGIN = 80;
export const TEXT_WIDTH = 1080 - MARGIN * 2;

/** Recipe units. */
export const UNIT = {
  sideSize: 30,
  pillSize: 22,
  pillHeight: 48,
  /** Space each side of the pill text; the recipe's 74 less the icon it dropped. */
  pillPad: 56,
  pillMargin: 14,
  ghostAbove: -38,
  ghostBelow: 58,
} as const;

/** The largest scale, where the pill is about 115 px tall: big enough to read across a room on a phone. */
export const MAX_SCALE = 2.4;

export interface LineWidths {
  before: number;
  after: number;
  /** Each pill word's text width in recipe units, without padding. */
  words: readonly number[];
}

/** The pill width for each word in recipe units. */
export const pillWidths = (words: readonly number[]) =>
  words.map((w) => w + UNIT.pillPad);

/**
 * One scale for the whole clip, fitted to the widest moment, so the type
 * never changes size as the pill grows and shrinks.
 */
export function fitScale(line: LineWidths): number {
  const widest = Math.max(0, ...pillWidths(line.words));
  const natural = line.before + line.after + widest + UNIT.pillMargin * 2;
  if (natural <= 0) return MAX_SCALE;
  return Math.min(MAX_SCALE, TEXT_WIDTH / natural);
}
