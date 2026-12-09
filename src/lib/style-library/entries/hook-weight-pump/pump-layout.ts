/**
 * How the hook breaks into lines and which word pumps, with no drawing in
 * it. The pumped word is measured at its heaviest, since that is the width
 * its slot keeps the whole time.
 */

export const TEXT_WIDTH = 920;
const MAX_SIZE = 112;
const MIN_SIZE = 68;
export const LINE_HEIGHT = 1.08;
/** Inter Medium and Black at -0.03em tracking, average glyph widths in ems, a little wide on purpose. */
const CHAR_EM = 0.54;
const HEAVY_CHAR_EM = 0.64;
/** The pumped word is set this much bigger than the rest of the line. */
export const PUMPED_EM = 1.14;
export const GAP_EM = 0.25;

export interface PumpToken {
  text: string;
  pumped: boolean;
}

const normal = (word: string) =>
  word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Splits the hook into words and marks the first match of `word`, or the last word. */
export function tokenize(hook: string, word: string): PumpToken[] {
  const words = hook.split(/\s+/).filter(Boolean);
  const wanted = normal(word);
  const found = wanted ? words.findIndex((w) => normal(w) === wanted) : -1;
  const at = found >= 0 ? found : words.length - 1;
  return words.map((text, i) => ({ text, pumped: i === at }));
}

const tokenWidth = (t: PumpToken, size: number): number =>
  [...t.text].length * (t.pumped ? HEAVY_CHAR_EM * PUMPED_EM : CHAR_EM) * size;

const lineWidth = (line: PumpToken[], size: number): number =>
  line.reduce((s, t) => s + tokenWidth(t, size), 0) +
  GAP_EM * size * Math.max(0, line.length - 1);

/** The two line split with the narrowest widest line, or one line when that is narrower still. */
function split(tokens: PumpToken[], size: number): PumpToken[][] {
  let best: PumpToken[][] = [tokens];
  let widest = lineWidth(tokens, size);
  if (widest <= TEXT_WIDTH && tokens.length <= 3) return best;
  for (let cut = 1; cut < tokens.length; cut += 1) {
    const lines = [tokens.slice(0, cut), tokens.slice(cut)];
    const w = Math.max(...lines.map((l) => lineWidth(l, size)));
    if (w < widest || (widest > TEXT_WIDTH && w <= widest)) {
      best = lines;
      widest = w;
    }
  }
  return best;
}

export interface PumpLayout {
  size: number;
  lines: PumpToken[][];
  height: number;
}

/** The largest size at which the hook fits in one or two lines. */
export function layoutPump(hook: string, word: string): PumpLayout | null {
  const tokens = tokenize(hook, word);
  if (tokens.length === 0) return null;
  let size = MAX_SIZE;
  let lines = split(tokens, size);
  while (
    size > MIN_SIZE &&
    Math.max(...lines.map((l) => lineWidth(l, size))) > TEXT_WIDTH
  ) {
    size -= 4;
    lines = split(tokens, size);
  }
  return { size, lines, height: lines.length * size * LINE_HEIGHT };
}
