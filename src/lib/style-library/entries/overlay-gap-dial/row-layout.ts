/**
 * The row of word blocks: their widths and how far apart the dial can push
 * them while staying inside the frame.
 */
export const ROW = {
  /** Widest the row may get, 90 px from either edge at full spread. */
  avail: 900,
  height: 88,
  restGap: 12,
  maxGap: 120,
  /** The card asks for at least four to five times the resting gap of travel. */
  minTravel: 48,
  centerX: 540,
} as const;

const MAX_FONT = 32;
const MIN_FONT = 20;

export function parseBlocks(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 5);
}

/** Roughly Inter's width at this size, with padding either side. Uneven widths read as a real row. */
export const blockWidth = (word: string, font: number) =>
  Math.ceil(Math.max(font * 3.4, word.length * font * 0.58 + font * 1.9));

export interface RowPlan {
  font: number;
  widths: number[];
  maxGap: number;
}

export function planRow(words: string[]): RowPlan {
  const gaps = Math.max(1, words.length - 1);
  let font = MAX_FONT;
  const sum = (size: number) =>
    words.reduce((total, word) => total + blockWidth(word, size), 0);
  while (font > MIN_FONT && sum(font) + gaps * ROW.minTravel > ROW.avail) {
    font -= 1;
  }
  const widths = words.map((word) => blockWidth(word, font));
  const room = (ROW.avail - sum(font)) / gaps;
  return {
    font,
    widths,
    maxGap: Math.max(ROW.restGap * 2, Math.min(ROW.maxGap, room)),
  };
}

/** Left edge of each block for a gap, the whole row kept centred. */
export function rowAt(widths: number[], gap: number) {
  const total =
    widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, widths.length - 1);
  const startX = ROW.centerX - total / 2;
  const xs: number[] = [];
  let at = startX;
  for (const width of widths) {
    xs.push(at);
    at += width + gap;
  }
  return { total, startX, xs };
}
