/** Colour sums for the control, from the creator's hex colours. */

type Rgba = [number, number, number, number];

function parse(hex: string): Rgba {
  const at = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const alpha = hex.length === 9 ? at(3) / 255 : 1;
  return [at(0), at(1), at(2), alpha];
}

const css = ([r, g, b, a]: Rgba) =>
  `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${Number(a.toFixed(3))})`;

/** Relative brightness 0..1, close enough to pick light or dark text. */
export function brightness(hex: string): number {
  const [r, g, b] = parse(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/**
 * The colour of a word that is not picked: the recipe's mid grey, a touch
 * lighter on a dark track. Opaque, so a word stays readable while the white
 * thumb slides under it.
 */
export const restingText = (controlColor: string): string =>
  brightness(controlColor) < 0.5 ? "#9599A3" : "#8E9097";

/** Mixes two hex colours, so a word's colour follows the thumb. */
export function mixColor(from: string, to: string, t: number): string {
  const a = parse(from);
  const b = parse(to);
  return css(a.map((v, i) => v + (b[i] - v) * t) as Rgba);
}
