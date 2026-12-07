/** The two colour roles of a design tool: selection white, and the accent only on what the dial moves. */
export const SELECT_WHITE = "#F4F4F2";
export const PICKED_FILL = "#F7F6F2";
export const DARK_INK = "#0D0E10";

const channels = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) || 0);

/** Two hex colours mixed by t. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = channels(a);
  const pb = channels(b);
  const k = Math.min(1, Math.max(0, t));
  return `rgb(${pa.map((x, i) => Math.round(x + (pb[i] - x) * k)).join(",")})`;
}

/** Dark text on a light surface, near white on a dark one. */
export function inkOn(hex: string): string {
  const [r, g, b] = channels(hex);
  const light = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return light > 0.6 ? DARK_INK : SELECT_WHITE;
}
