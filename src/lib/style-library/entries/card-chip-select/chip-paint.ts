import { rgba } from "../../shared/rgba";

const channels = (hex: string) =>
  [0, 1, 2].map((i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16));

export const isLight = (hex: string): boolean => {
  const [r, g, b] = channels(hex).map((c) => c / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5;
};

/** The recipe's ink on light surfaces, white on dark ones. */
export const inkOn = (hex: string): string =>
  isLight(hex) ? "#0D1324" : "#FFFFFF";

/** `a` to `b` by `p` (0..1), as CSS rgb. */
export function mixColor(p: number, a: string, b: string): string {
  const A = channels(a);
  const B = channels(b);
  const q = Math.min(1, Math.max(0, p));
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * q)).join(",")})`;
}

/** A hex colour moved toward white (positive) or black (negative). */
export function shade(hex: string, amount: number): string {
  const target = amount >= 0 ? 255 : 0;
  const hexOf = (v: number) =>
    Math.round(v + (target - v) * Math.abs(amount))
      .toString(16)
      .padStart(2, "0");
  return `#${channels(hex).map(hexOf).join("")}`;
}

/** The two-layer soft shadow of the recipe: a contact shadow and an ambient one that grows with height. */
export function softShadow(
  elevation: number,
  strength = 1,
  color = "#0C1A3A",
): string {
  const e = Math.max(0, elevation);
  const contact = (0.12 * strength) / (1 + e / 24);
  const ambient = (0.08 + (Math.min(e, 64) / 64) * 0.22) * strength;
  const r = (v: number) => v.toFixed(1);
  return (
    `0 ${r(0.5 + e * 0.06)}px ${r(1 + e * 0.18)}px ${rgba(color, contact)}, ` +
    `0 ${r(e * 0.55)}px ${r(e * 1.3)}px ${r(-e * 0.22)}px ${rgba(color, ambient)}`
  );
}

/** A chip's face: a slight fall from top to bottom, as the recipe's porcelain chip has. */
export const chipFace = (hex: string) =>
  `linear-gradient(180deg, ${shade(hex, 0.06)}, ${shade(hex, -0.04)})`;

export const chipLine = (hex: string) =>
  isLight(hex) ? "rgba(15,30,60,0.10)" : "rgba(255,255,255,0.14)";
