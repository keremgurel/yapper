/** Dark ink on a light tape, white on a dark one. */
export function inkFor(hex: string): string {
  const c = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  const lum = 0.2126 * c(0) + 0.7152 * c(1) + 0.0722 * c(2);
  return lum > 0.55 ? "#15171C" : "#FFFFFF";
}
