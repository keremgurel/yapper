/**
 * The colour of the line at the close. The recipe pushes it to pure black on
 * white paper, the strongest contrast it has. Over a take the strongest
 * contrast is light, so the ink is pushed toward white instead.
 */
export function flashInk(hex: string, flash: number): string {
  const amount = Math.min(1, Math.max(0, flash)) * 0.4;
  const channel = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const mixed = [0, 1, 2].map((i) =>
    Math.round(channel(i) + (255 - channel(i)) * amount)
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${mixed.join("")}`.toUpperCase();
}
