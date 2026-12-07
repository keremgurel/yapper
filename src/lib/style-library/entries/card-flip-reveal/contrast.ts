/** True when a `#RRGGBB` colour is light enough that dark text reads on it. */
export function isLight(hex: string): boolean {
  const c = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  const lum = 0.2126 * c(0) + 0.7152 * c(1) + 0.0722 * c(2);
  return lum > 0.55;
}

/** Text colours for a face: the main ink and a softer one. */
export function inkOn(hex: string): { text: string; soft: string } {
  return isLight(hex)
    ? { text: "#17140F", soft: "rgba(23,20,15,0.55)" }
    : { text: "#FFFFFF", soft: "rgba(255,255,255,0.58)" };
}
