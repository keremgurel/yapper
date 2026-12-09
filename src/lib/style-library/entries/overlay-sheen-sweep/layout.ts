/**
 * How the claim breaks into one or two lines and how big it is set, with no
 * drawing in it. Widths are estimates, so they are kept a little wide.
 */

/** The plate may be this wide on the 1080 frame. */
export const PLATE_MAX_W = 960;
/** Side padding of the plate, as a share of the type size. */
export const PAD_X_EM = 0.62;
export const PAD_Y_EM = 0.4;
/** The chip is set a little smaller than the line, with its own padding. */
export const CHIP_SCALE = 0.84;
const CHIP_PAD_EM = 0.72;
/** Inter Bold at tight tracking: average glyph and space widths in ems. */
const CHAR_EM = 0.56;
const SPACE_EM = 0.26;
/** One line wins while it can be set at least this big. */
const ONE_LINE_MIN = 84;
const MAX_SIZE = 120;
const TWO_LINE_MAX = 112;
const MIN_SIZE = 60;

export interface ClaimToken {
  text: string;
  chip: boolean;
}

export interface ClaimLayout {
  lines: ClaimToken[][];
  size: number;
  /** Estimated plate size in pixels, for lining the light up with the text. */
  width: number;
  height: number;
}

const normal = (word: string) =>
  word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Words of the claim, with the chip phrase kept whole as one token. Matching
 * ignores case and punctuation. No match, or no chip, gives no chip.
 */
export function tokenize(line: string, chip: string): ClaimToken[] {
  const words = line.split(/\s+/).filter(Boolean);
  const wanted = chip.split(/\s+/).map(normal).filter(Boolean);
  let at = -1;
  if (wanted.length > 0) {
    for (let i = 0; i + wanted.length <= words.length && at < 0; i += 1) {
      if (wanted.every((w, k) => normal(words[i + k]) === w)) at = i;
    }
  }
  if (at < 0) return words.map((text) => ({ text, chip: false }));
  return [
    ...words.slice(0, at).map((text) => ({ text, chip: false })),
    { text: words.slice(at, at + wanted.length).join(" "), chip: true },
    ...words.slice(at + wanted.length).map((text) => ({ text, chip: false })),
  ];
}

const tokenEm = (token: ClaimToken): number => {
  const glyphs = [...token.text].reduce(
    (sum, ch) => sum + (ch === " " ? SPACE_EM : CHAR_EM),
    0,
  );
  return token.chip ? (glyphs + CHIP_PAD_EM) * CHIP_SCALE : glyphs;
};

/** Width of a line in ems of the type size. */
export const lineEm = (tokens: ClaimToken[]): number =>
  tokens.reduce((sum, t) => sum + tokenEm(t), 0) +
  Math.max(0, tokens.length - 1) * SPACE_EM;

/** The largest size at which a line of `em` ems fits in the plate with its padding. */
const sizeFor = (em: number): number => PLATE_MAX_W / (em + 2 * PAD_X_EM);

/** The two-line split whose longer line is shortest. */
function balancedSplit(tokens: ClaimToken[]): ClaimToken[][] {
  let best: ClaimToken[][] = [tokens];
  let bestEm = Infinity;
  for (let i = 1; i < tokens.length; i += 1) {
    const lines = [tokens.slice(0, i), tokens.slice(i)];
    const widest = Math.max(...lines.map(lineEm));
    if (widest < bestEm) {
      bestEm = widest;
      best = lines;
    }
  }
  return best;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

/** One line when it can be big, otherwise two balanced lines set bigger. */
export function layoutClaim(tokens: ClaimToken[]): ClaimLayout {
  if (tokens.length === 0) return { lines: [], size: 0, width: 0, height: 0 };
  const oneLine = sizeFor(lineEm(tokens));
  const lines =
    oneLine >= ONE_LINE_MIN || tokens.length < 2
      ? [tokens]
      : balancedSplit(tokens);
  const widest = Math.max(...lines.map(lineEm));
  const size = Math.round(
    clamp(
      sizeFor(widest),
      MIN_SIZE,
      lines.length === 1 ? MAX_SIZE : TWO_LINE_MAX,
    ),
  );
  return {
    lines,
    size,
    width: Math.min(PLATE_MAX_W, (widest + 2 * PAD_X_EM) * size),
    height: (lines.length * 1.14 + 2 * PAD_Y_EM) * size,
  };
}
