/** Five colours per palette, one per person, in arrival order. */
export const PALETTES = {
  bright: ["#3D63FF", "#12B76A", "#FF7A1A", "#8B5CF6", "#FF3D8B"],
  warm: ["#FF5B2E", "#F5A524", "#E8457A", "#9D4EDD", "#B4532A"],
  cool: ["#2F6BFF", "#19C3B1", "#7C5CFF", "#3DB2FF", "#22C55E"],
} as const;

export type PaletteId = keyof typeof PALETTES;

/** Dark ink on light colours, white on dark ones. */
export function inkOn(hex: string): string {
  const c = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  const lin = (v: number) =>
    v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  const lum = 0.2126 * lin(c(0)) + 0.7152 * lin(c(1)) + 0.0722 * lin(c(2));
  return lum > 0.45 ? "#11141B" : "#FFFFFF";
}
