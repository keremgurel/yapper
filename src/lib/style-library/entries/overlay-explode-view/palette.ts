/** Relative brightness of a hex colour, 0 for black and 1 for white. */
export const luminance = (hex: string): number => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

export interface ScenePalette {
  background: string;
  accent: string;
  /** Title and label text on the background. */
  text: string;
  textMuted: string;
  /** The drawn app: screen, panels, lines and type. */
  screen: string;
  panel: string;
  line: string;
  ink: string;
  inkMuted: string;
  inkFaint: string;
  /** The side of each raised layer, and of the phone body. */
  layerEdge: string;
  body: string;
  shadow: string;
}

/** Every colour of the scene from the two a creator picks. The app stays light; the text follows the background. */
export function scenePalette(background: string, accent: string): ScenePalette {
  const dark = luminance(background) < 0.45;
  return {
    background,
    accent,
    text: dark ? "#FFFFFF" : "#12151C",
    textMuted: dark ? "rgba(255,255,255,0.62)" : "rgba(18,21,28,0.6)",
    screen: "#EEF1F6",
    panel: "#FFFFFF",
    line: "rgba(20,24,33,0.09)",
    ink: "#151922",
    inkMuted: "#5B6372",
    inkFaint: "#A3AAB6",
    layerEdge: "#C3CAD7",
    body: dark ? "#2A2F39" : "#1C2028",
    shadow: dark ? "#000000" : "#0B1020",
  };
}
