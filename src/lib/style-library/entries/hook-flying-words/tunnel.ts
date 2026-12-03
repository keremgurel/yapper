/**
 * The geometry of the word tunnel, with no drawing in it. Ported from the
 * flying-words card of video-shotcraft (Apache-2.0) and turned upright: the
 * recipe spreads words on a flat ellipse across a 1920 x 1080 frame; here
 * the ellipse stands up to fill a 1080 x 1920 one.
 */

/** Perspective distance and the depth a word travels, from the recipe's native 1920 values. */
const PERSPECTIVE = 4400;
const Z_FAR = -7000;
const Z_NEAR = 3200;
/** The recipe's flat ellipse (y x 0.6) stood upright for a tall frame. */
const STRETCH_X = 0.8;
const STRETCH_Y = 1.45;
const GOLDEN_ANGLE = 2.39996;

/** Opacity over a word's life: bright by a quarter, half by 0.6, gone at the camera. */
const LIFE_OPACITY = [0, 1, 0.5, 0.2, 0];
const LIFE_AT = [0, 0.25, 0.6, 0.85, 1];

/** At least this many words in the tunnel, or it looks empty. */
export const MIN_WORDS = 12;
const MAX_WORDS = 25;

/** A stable pseudo-random number in 0..1 for a seed, so every render is the same. */
export const seeded = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export interface TunnelWord {
  text: string;
  accent: boolean;
  /** Type size in design pixels. */
  size: number;
  /** Which of three greys a plain word uses, 0 the brightest. */
  shade: number;
  x: number;
  y: number;
  /** Where in its cycle the word starts, 0..1. */
  phase: number;
}

/** Splits the comma list, repeats it up to the minimum and lays each word out on the golden angle. */
export function tunnelWords(keywords: string): TunnelWord[] {
  const given = keywords
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean)
    .slice(0, MAX_WORDS);
  if (given.length === 0) return [];
  const words: string[] = [];
  while (words.length < MIN_WORDS) words.push(...given);
  const list = words.length > MAX_WORDS ? words.slice(0, MAX_WORDS) : words;

  return list.map((text, i) => {
    const angle = i * GOLDEN_ANGLE + seeded(i * 7 + 1) * 0.8;
    const radius = 300 + seeded(i * 13 + 2) * 560;
    return {
      text,
      accent: i % 5 === 3,
      size: 46 + seeded(i + 3) * 40,
      shade: Math.floor(seeded(i + 5) * 3),
      x: Math.cos(angle) * radius * STRETCH_X,
      y: Math.sin(angle) * radius * STRETCH_Y,
      phase: i / list.length,
    };
  });
}

/** How far along its pass a word is at `time`: 0 at the far end, 1 past the camera. */
export const passProgress = (time: number, passS: number, phase: number) =>
  (((time / passS + phase) % 1) + 1) % 1;

export function lifeOpacity(u: number): number {
  for (let k = 0; k < LIFE_AT.length - 1; k += 1) {
    if (u <= LIFE_AT[k + 1]) {
      const t = (u - LIFE_AT[k]) / (LIFE_AT[k + 1] - LIFE_AT[k]);
      return LIFE_OPACITY[k] + (LIFE_OPACITY[k + 1] - LIFE_OPACITY[k]) * t;
    }
  }
  return 0;
}

export interface Projected {
  x: number;
  y: number;
  scale: number;
}

/**
 * Where a point of the tunnel lands on screen at pass progress `u`, around
 * the centre (`cx`, `cy`). Words drift outwards as they near the camera
 * (0.5 far, 1.85 at the lens), which is what makes the depth read.
 */
export function project(
  x: number,
  y: number,
  u: number,
  roll: number,
  cx: number,
  cy: number,
  drift = true,
): Projected {
  const z = Z_FAR + (Z_NEAR - Z_FAR) * u;
  const spread = drift ? 0.5 + u * 1.35 : 1;
  const scale = PERSPECTIVE / (PERSPECTIVE - z);
  const cos = Math.cos(roll);
  const sin = Math.sin(roll);
  const rx = x * cos - y * sin;
  const ry = x * sin + y * cos;
  return { x: cx + rx * spread * scale, y: cy + ry * spread * scale, scale };
}
