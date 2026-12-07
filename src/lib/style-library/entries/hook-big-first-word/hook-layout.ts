/**
 * Where the hook's words go on the 1080 frame, with no drawing in it. Lines
 * are broken here so the first word's position is known before anything is
 * drawn: the whole line scales about that word, so it has to be fixed.
 */

export const MARGIN = 80;
export const TEXT_WIDTH = 1080 - MARGIN * 2;
const MAX_SIZE = 96;
const MIN_SIZE = 60;
const MAX_LINES = 3;
export const LINE_HEIGHT = 1.04;
/** Inter ExtraBold at -0.03em tracking, average glyph and space width in ems, a little wide on purpose. */
const CHAR_EM = 0.58;
const SPACE_EM = 0.25;
/** The big word may fill the frame but never run past this width. */
const LEAD_MAX_WIDTH = 1000;
/** Baseline below the top of a line box for Inter at this line height, in ems. */
const BASELINE_EM = 0.89;

export const textWidth = (text: string, size: number): number =>
  [...text].length * CHAR_EM * size;

function breakLines(words: string[], size: number): string[][] {
  const lines: string[][] = [];
  let line: string[] = [];
  let width = 0;
  for (const word of words) {
    const w = textWidth(word, size);
    const next = line.length === 0 ? w : width + SPACE_EM * size + w;
    if (line.length > 0 && next > TEXT_WIDTH) {
      lines.push(line);
      line = [word];
      width = w;
    } else {
      line.push(word);
      width = next;
    }
  }
  if (line.length > 0) lines.push(line);
  return lines;
}

export interface HookLayout {
  size: number;
  lines: string[][];
  /** The first word's centre, from the left edge of the frame. */
  leadCenterX: number;
  /** The first line's baseline, from the top of the hook block. */
  baseline: number;
  height: number;
  /** The starting scale: the recipe's 2.3, less if a long first word would run off the frame. */
  initialScale: number;
}

/** The biggest size up to 96 px at which the hook fits in three lines, left aligned. */
export function layoutHook(hook: string, initial: number): HookLayout | null {
  const words = hook.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  let size = MAX_SIZE;
  let lines = breakLines(words, size);
  while (size > MIN_SIZE) {
    const widest = Math.max(...words.map((w) => textWidth(w, size)));
    if (lines.length <= MAX_LINES && widest <= TEXT_WIDTH) break;
    size -= 4;
    lines = breakLines(words, size);
  }
  const leadWidth = textWidth(words[0], size);
  return {
    size,
    lines,
    leadCenterX: MARGIN + leadWidth / 2,
    baseline: BASELINE_EM * size,
    height: lines.length * size * LINE_HEIGHT,
    initialScale: Math.min(initial, LEAD_MAX_WIDTH / (leadWidth * 1.06)),
  };
}
