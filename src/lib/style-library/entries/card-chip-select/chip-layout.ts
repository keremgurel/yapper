/**
 * Where everything sits, worked out from the text alone. The recipe gives
 * every chip a fixed width so the picked one can be moved back to the centre
 * line without measuring the page; here the widths come from the label length
 * the same way, so the move stays exact for a creator's own words.
 */

export const CHIP_H = 108;
export const CHIP_FONT = 40;
const CHIP_PAD = 44;
/** Room for the tick that grows inside the picked chip. */
const CHECK_W = 34;
const GAP = 22;
const ROW_GAP = 22;
/** 1080 wide with 70 px either side. */
export const MAX_ROW_W = 940;
const CENTER_X = 540;
/** Inter at 600 averages a little over half an em per character. */
const EM_PER_CHAR = 0.56;
/** The picked chip settles at 88% of its size. */
export const SETTLED_SCALE = 0.88;
const QUESTION_ROW = 120;
export const MAX_CHOICES = 6;

export interface ChipBox {
  x: number;
  y: number;
  width: number;
}

export interface ChipLayout {
  chips: ChipBox[];
  questionTop: number;
  questionSize: number;
  /** Where the middle of the picked chip ends up. */
  settledY: number;
  resultTop: number;
  resultSize: number;
  noteTop: number;
  /** The lowest pixel anything reaches, for the scrim behind it. */
  bottom: number;
}

/** One option per line, blank lines skipped, six at most. */
export function parseChoices(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_CHOICES);
}

export const chipWidth = (label: string, picked: boolean): number =>
  Math.min(
    MAX_ROW_W,
    Math.round(
      label.length * CHIP_FONT * EM_PER_CHAR +
        CHIP_PAD * 2 +
        (picked ? CHECK_W : 0),
    ),
  );

/** A single line of text sized to fit the row width, between `min` and `max`. */
export const fitSize = (
  text: string,
  max: number,
  min: number,
  emPerChar: number,
) =>
  Math.max(
    min,
    Math.min(max, MAX_ROW_W / Math.max(1, text.length * emPerChar)),
  );

const rowWidth = (widths: number[]) =>
  widths.reduce((sum, w) => sum + w, 0) + GAP * Math.max(0, widths.length - 1);

/**
 * The recipe's 3 + 2: up to three options on one line, otherwise the first
 * row takes the larger half. Rows too wide for the frame wrap greedily.
 */
export function packRows(widths: number[]): number[][] {
  const ids = widths.map((_, i) => i);
  const first = ids.length <= 3 ? ids.length : Math.ceil(ids.length / 2);
  const balanced = [ids.slice(0, first), ids.slice(first)].filter(
    (r) => r.length,
  );
  if (
    balanced.every((row) => rowWidth(row.map((i) => widths[i])) <= MAX_ROW_W)
  ) {
    return balanced;
  }
  const rows: number[][] = [];
  for (const i of ids) {
    const row = rows[rows.length - 1];
    if (row && rowWidth([...row, i].map((k) => widths[k])) <= MAX_ROW_W)
      row.push(i);
    else rows.push([i]);
  }
  return rows;
}

export function chipLayout(
  labels: string[],
  picked: number,
  top: number,
  question: string,
  result: string,
): ChipLayout {
  const widths = labels.map((label, i) => chipWidth(label, i === picked));
  const rows = packRows(widths);
  const chipsTop = top + (question ? QUESTION_ROW : 0);
  const chips: ChipBox[] = [];
  rows.forEach((row, r) => {
    let x = CENTER_X - rowWidth(row.map((i) => widths[i])) / 2;
    for (const i of row) {
      chips[i] = { x, y: chipsTop + r * (CHIP_H + ROW_GAP), width: widths[i] };
      x += widths[i] + GAP;
    }
  });
  const questionSize = fitSize(question, 64, 40, 0.54);
  // The picked chip takes the question's line, as it does in the recipe.
  const settledY = question ? top + 42 : chipsTop + CHIP_H / 2;
  const resultTop = settledY + (CHIP_H * SETTLED_SCALE) / 2 + 30;
  const resultSize = fitSize(result, 128, 56, 0.56);
  const noteTop = resultTop + resultSize * 1.12 + 22;
  const chipsBottom = chipsTop + rows.length * (CHIP_H + ROW_GAP) - ROW_GAP;
  return {
    chips,
    questionTop: top,
    questionSize,
    settledY,
    resultTop,
    resultSize,
    noteTop,
    bottom: Math.max(chipsBottom, noteTop + 66),
  };
}
