/** Type sizes for the 1080 frame, chosen from the text so nothing runs past the 80 px margins. */

export const MARGIN = 80;
export const TEXT_WIDTH = 1080 - MARGIN * 2;
/** Inter 700 and 800 run about this wide per character, as a share of the size. */
const CHAR_W = 0.56;

/** The recipe's 96 px for a short start, smaller as it gets longer so it stays within three lines. */
export function stemSize(stem: string): number {
  const n = stem.trim().length;
  if (n <= 22) return 92;
  if (n <= 34) return 80;
  return 68;
}

/** The recipe's 64 px pill type, smaller when the longest word would not fit across. */
export function pillSize(words: readonly string[]): number {
  const longest = Math.max(1, ...words.map((w) => w.length));
  const pad = 1.2 * 64;
  return Math.round(Math.min(64, (TEXT_WIDTH - pad) / (longest * CHAR_W)));
}

/** The landing word matches the start's size, and only shrinks if it would not fit on one line. */
export function finalSize(final: string, stem: number): number {
  const n = Math.max(1, final.length);
  return Math.round(Math.min(stem, TEXT_WIDTH / (n * CHAR_W)));
}

export const pillHeight = (size: number) =>
  Math.round(size * 1.2 + size * 0.44);
