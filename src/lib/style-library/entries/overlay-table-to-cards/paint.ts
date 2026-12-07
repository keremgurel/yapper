/** Colour sums for the checklist, from the creator's hex colours. */

type Rgb = [number, number, number];

const parse = (hex: string): Rgb => {
  const at = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return [at(0), at(1), at(2)];
};

/** Relative brightness 0..1, close enough to pick light or dark text. */
export function brightness(hex: string): number {
  const [r, g, b] = parse(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** Text that reads on `surface`: near black on light colours, white on dark ones. */
export const inkOn = (surface: string): string =>
  brightness(surface) > 0.55 ? "#15171D" : "#FFFFFF";

/** Mixes two hex colours into an opaque hex colour. */
export function mixColor(from: string, to: string, t: number): string {
  const a = parse(from);
  const b = parse(to);
  return (
    "#" +
    a
      .map((v, i) =>
        Math.round(v + (b[i] - v) * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
      .toUpperCase()
  );
}

/** A row's surface: the panel colour lifted toward white, so rows read on the panel. */
export const rowSurface = (panel: string): string =>
  mixColor(panel, brightness(panel) > 0.55 ? "#000000" : "#FFFFFF", 0.07);
