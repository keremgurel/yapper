/**
 * The dial as plain numbers, in the card's own pixels. A 270 degree arc
 * with its gap at the bottom, like the recipe's: dial angle 0 is lower left
 * and 270 is lower right.
 */
export const CARD_W = 520;
export const CARD_H = 580;
export const R = 180;
export const CX = CARD_W / 2;
export const CY = 236;
export const SWEEP_DEG = 270;
/** Where the top zone starts, as in the recipe (225 of 270). */
export const ZONE_FROM_DEG = 225;
/** Below the hub: the readout top and the label top. */
export const READOUT_TOP = CY + R * 0.78;
export const LABEL_TOP = CY + R * 1.42;

/** A point at dial angle `deg` and radius `r`. */
export function polar(deg: number, r: number): [number, number] {
  const a = ((135 + deg) * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
}

/** An SVG arc along the dial from `d0` to `d1` degrees. */
export function arcPath(d0: number, d1: number, r: number): string {
  const [x0, y0] = polar(d0, r);
  const [x1, y1] = polar(Math.max(d0 + 0.01, d1), r);
  const large = d1 - d0 > 180 ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

export interface Tick {
  deg: number;
  major: boolean;
  zone: boolean;
  /** 0..1 along the dial, for the label under a major tick. */
  fraction: number;
}

/** 31 ticks every 9 degrees, every third one major, as in the recipe. */
export const TICKS: readonly Tick[] = Array.from({ length: 31 }, (_, k) => ({
  deg: k * 9,
  major: k % 3 === 0,
  zone: k * 9 >= ZONE_FROM_DEG,
  fraction: k / 30,
}));
