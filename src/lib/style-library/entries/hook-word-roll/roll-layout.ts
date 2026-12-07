/** Type size and placement on the 1080 frame, chosen from the text so nothing runs past the margins. */

export const MARGIN = 84;
export const TEXT_WIDTH = 1080 - MARGIN * 2;
/** Inter 800 runs about this wide per character, as a share of the size. */
const CHAR_W = 0.56;
/** The card's 14 px gap and 44 px rows on 30 px type. */
export const GAP_EM = 14 / 30;
export const ROW_EM = 44 / 30;
export const MAX_SIZE = 96;
/** Below this the sentence is too small to be a hook, so the start goes on its own lines. */
export const MIN_INLINE_SIZE = 60;
/** The start of the sentence wraps to at most this many lines when it sits above. */
const STACK_LINES = 2;

export interface RollLayout {
  size: number;
  row: number;
  /** True when the start and the reel share one line, as on the card. */
  inline: boolean;
  /** Rows of the window above the middle one: three rows inline, a sliver when the start sits above. */
  above: number;
}

export function rollLayout(stem: string, words: readonly string[]): RollLayout {
  const longest = Math.max(1, ...words.map((w) => w.length));
  const wordFit = TEXT_WIDTH / (longest * CHAR_W);
  const inlineFit = stem
    ? TEXT_WIDTH / ((stem.length + longest) * CHAR_W + GAP_EM)
    : wordFit;
  const inline = inlineFit >= MIN_INLINE_SIZE;
  const size = Math.round(
    inline
      ? Math.min(MAX_SIZE, inlineFit)
      : Math.min(
          MAX_SIZE,
          wordFit,
          (TEXT_WIDTH * STACK_LINES * 0.85) / (stem.length * CHAR_W),
        ),
  );
  return {
    size,
    row: Math.round(size * ROW_EM),
    inline,
    above: inline ? 1.5 : 0.6,
  };
}

/** Keeps the window inside the frame, whatever height was asked for. */
export function clampCenter(centerY: number, layout: RollLayout): number {
  const top =
    layout.row * layout.above + (layout.inline ? 0 : layout.size * 2.2);
  const bottom = layout.row * 1.5;
  return Math.min(
    1920 - bottom - 40,
    Math.max(top + (layout.inline ? 40 : 100), centerY),
  );
}

/** Up to six words; more and viewers count instead of reading. */
export const MAX_WORDS = 6;

/** One word per line. Past six, the extra middle ones are dropped so the last line still lands. */
export function parseWords(text: string): string[] {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length <= MAX_WORDS) return lines;
  return [...lines.slice(0, MAX_WORDS - 1), lines[lines.length - 1]];
}
