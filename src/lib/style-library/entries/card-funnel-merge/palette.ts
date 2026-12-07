const luminance = (hex: string): number => {
  const c = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  return 0.2126 * c(0) + 0.7152 * c(1) + 0.0722 * c(2);
};

export interface Ink {
  text: string;
  /** The label's words before they ink in, as `#RRGGBB`. */
  dim: string;
  /** The hairline around a chip or the card. */
  line: string;
}

/** Text that stays readable on a chip or the result card: dark on light, white on dark. */
export function inkOn(surface: string): Ink {
  return luminance(surface) > 0.55
    ? { text: "#15161B", dim: "#B9BBC3", line: "rgba(20,22,28,0.1)" }
    : { text: "#FFFFFF", dim: "#5E6069", line: "rgba(255,255,255,0.14)" };
}

/** Linear mix of two `#RRGGBB` colours, for the label inking from dim to full. */
export function mixHex(a: string, b: string, p: number): string {
  const ch = (h: string, i: number) =>
    parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const q = Math.min(1, Math.max(0, p));
  const out = [0, 1, 2].map((i) =>
    Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * q),
  );
  return `rgb(${out.join(",")})`;
}
