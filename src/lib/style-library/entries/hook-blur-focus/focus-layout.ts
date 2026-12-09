/**
 * Where the hook's words sit on the 1080 frame, with no drawing in it. The
 * browser places the words; this only picks the size and the line breaks,
 * and estimates where the first word lands so it can start in the middle of
 * the frame and travel to its slot.
 */

export const TEXT_WIDTH = 920;
const MAX_SIZE = 124;
const MIN_SIZE = 72;
export const LINE_HEIGHT = 1.06;
/** Inter ExtraBold at -0.035em tracking, average glyph width in ems, a little wide on purpose. */
const CHAR_EM = 0.58;
export const GAP_EM = 0.26;
/** The first word starts this wide at most, so it fills the frame without running off it. */
const LEAD_START_WIDTH = 960;
const LEAD_MAX_SCALE = 3.6;

export const wordWidth = (word: string, size: number): number =>
  [...word].length * CHAR_EM * size;

const lineWidth = (words: string[], size: number): number =>
  words.reduce((sum, w) => sum + wordWidth(w, size), 0) +
  GAP_EM * size * Math.max(0, words.length - 1);

/** Every way to cut `words` into `count` non-empty runs, as cut positions. */
function cuts(n: number, count: number): number[][] {
  if (count === 1) return [[]];
  const out: number[][] = [];
  for (let first = 1; first <= n - count + 1; first += 1) {
    for (const rest of cuts(n - first, count - 1)) {
      out.push([first, ...rest.map((c) => c + first)]);
    }
  }
  return out;
}

/** The split into `count` lines with the narrowest widest line, so the block reads as an even shape. */
export function balance(
  words: string[],
  size: number,
  count: number,
): string[][] {
  let best: string[][] = [words];
  let bestWidth = Infinity;
  for (const at of cuts(words.length, count)) {
    const edges = [0, ...at, words.length];
    const lines = edges.slice(1).map((end, i) => words.slice(edges[i], end));
    const widest = Math.max(...lines.map((l) => lineWidth(l, size)));
    if (widest < bestWidth) {
      bestWidth = widest;
      best = lines;
    }
  }
  return best;
}

export interface FocusLayout {
  size: number;
  lines: string[][];
  height: number;
  /** The first word's centre once settled, from the block's top left. */
  leadX: number;
  leadY: number;
  /** How much bigger the first word starts than it ends. */
  leadScale: number;
}

/**
 * Two lines when there is more than one word, three only when two will not
 * fit at the smallest size. The largest size that fits wins.
 */
export function layoutFocus(hook: string): FocusLayout | null {
  const words = hook.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const counts = words.length === 1 ? [1] : words.length <= 2 ? [1, 2] : [2, 3];
  let chosen: { size: number; lines: string[][] } | null = null;
  for (const count of counts) {
    if (count > words.length) continue;
    for (let size = MAX_SIZE; size >= MIN_SIZE; size -= 4) {
      const lines = balance(words, size, count);
      if (Math.max(...lines.map((l) => lineWidth(l, size))) <= TEXT_WIDTH) {
        if (!chosen || size > chosen.size) chosen = { size, lines };
        break;
      }
    }
    if (chosen && chosen.size >= 100) break;
  }
  if (!chosen)
    chosen = {
      size: MIN_SIZE,
      lines: balance(words, MIN_SIZE, Math.min(3, words.length)),
    };
  const { size, lines } = chosen;
  const first = lines[0];
  const leadWidth = wordWidth(first[0], size);
  return {
    size,
    lines,
    height: lines.length * size * LINE_HEIGHT,
    leadX: 540 - lineWidth(first, size) / 2 + leadWidth / 2,
    leadY: (size * LINE_HEIGHT) / 2,
    leadScale: Math.max(
      1.6,
      Math.min(LEAD_MAX_SCALE, LEAD_START_WIDTH / leadWidth),
    ),
  };
}
