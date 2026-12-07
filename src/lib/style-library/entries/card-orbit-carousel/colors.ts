const channels = (hex: string): number[] =>
  [0, 1, 2].map((i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16));

/** `a` blended toward `b` by `t` (0..1), as CSS `rgb()`. Both are `#RRGGBB`. */
export function mixHex(a: string, b: string, t: number): string {
  const q = Math.min(1, Math.max(0, t));
  const from = channels(a);
  const to = channels(b);
  return `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * q)).join(",")})`;
}

/** True when a `#RRGGBB` colour is light enough that dark text reads on it. */
export function isLight(hex: string): boolean {
  const [r, g, b] = channels(hex).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55;
}

/** Text colours for a card face: the title ink and the resting number. */
export function inkOn(hex: string): { text: string; rest: string } {
  return isLight(hex)
    ? { text: "#14161C", rest: "#9A9DA6" }
    : { text: "#FFFFFF", rest: "#5C6170" };
}
