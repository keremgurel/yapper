/**
 * How big the hook is set and how many lines it takes, with no drawing in
 * it. The browser wraps the words; this only estimates widths to pick a size
 * at which both takes of the line fit in three lines, and to reserve the
 * height of the taller take so the block never jumps when the line changes.
 */

/** Text runs from the left margin to the right one on the 1080 frame. */
export const LINE_LEFT = 80;
export const LINE_WIDTH = 920;
export const LINE_HEIGHT = 1.12;
const MAX_SIZE = 104;
const MIN_SIZE = 60;
const MAX_LINES = 3;
/** Inter Bold at -0.02em tracking: average glyph and space width in ems, kept a little wide on purpose. */
const CHAR_EM = 0.58;
const SPACE_EM = 0.27;

const wordWidth = (word: string, size: number) => word.length * CHAR_EM * size;

/** Estimated lines `text` wraps to at `size` in the line width. */
export function lineCount(text: string, size: number): number {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;
  let lines = 1;
  let width = 0;
  for (const word of words) {
    const w = wordWidth(word, size);
    const next = width === 0 ? w : width + SPACE_EM * size + w;
    if (width > 0 && next > LINE_WIDTH) {
      lines += 1;
      width = w;
    } else {
      width = next;
    }
  }
  return lines;
}

/** The largest size at which every word fits a line and both takes fit in three lines. */
export function fitSize(takes: string[]): number {
  for (let size = MAX_SIZE; size > MIN_SIZE; size -= 2) {
    const fits = takes.every(
      (take) =>
        lineCount(take, size) <= MAX_LINES &&
        take.split(/\s+/).every((word) => wordWidth(word, size) <= LINE_WIDTH),
    );
    if (fits) return size;
  }
  return MIN_SIZE;
}

/** Height to reserve: the taller of the two takes. */
export const blockHeight = (takes: string[], size: number): number =>
  Math.max(1, ...takes.map((take) => lineCount(take, size))) *
  size *
  LINE_HEIGHT;
