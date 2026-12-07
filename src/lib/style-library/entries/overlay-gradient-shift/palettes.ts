/** A colour as hue in degrees, saturation and lightness in percent. */
export type Hsl = readonly [number, number, number];

/**
 * One look of the living background. Each stage keeps a bright stop, a
 * middle stop and a near-black stop, so the moving parts read as light
 * moving rather than a flat field changing colour.
 */
export interface GradientPalette {
  /** The linear stage: bright and middle stops at the start and end of the sweep, and the dark stop. */
  linear: { bright: [Hsl, Hsl]; middle: [Hsl, Hsl]; dark: Hsl };
  /** The radial stage: the spot's core and middle at start and end, and the dark outer ring. */
  radial: { core: [Hsl, Hsl]; middle: [Hsl, Hsl]; outer: Hsl };
  /** The conic ring, three colours; the first is repeated to close the ring. */
  ring: readonly [Hsl, Hsl, Hsl];
  /** The soft bloom that rises before the slam: main body and drifting core. */
  bloom: { body: string; core: string };
  /** The field everything sits on, and the near-black the slam presses to. */
  base: string;
  slam: string;
  /** Tinted dark for scrims and the vignette. */
  shade: string;
  /** The last line glows in this before it settles to the title colour. */
  glow: string;
  /** Film grain strength. Only the grainy palette shows it. */
  grain: number;
}

export const GRADIENT_PALETTES = {
  ember: {
    linear: {
      bright: [
        [18, 92, 62],
        [8, 88, 62],
      ],
      middle: [
        [350, 70, 38],
        [335, 70, 40],
      ],
      dark: [300, 45, 6],
    },
    radial: {
      core: [
        [30, 95, 66],
        [12, 92, 64],
      ],
      middle: [
        [345, 68, 36],
        [325, 64, 34],
      ],
      outer: [300, 40, 7],
    },
    ring: [
      [14, 90, 58],
      [340, 78, 56],
      [42, 95, 62],
    ],
    bloom: { body: "#D2405A", core: "#FFA24C" },
    base: "#14060F",
    slam: "#0C0609",
    shade: "#0E0509",
    glow: "#FF9A5C",
    grain: 0.04,
  },
  lagoon: {
    linear: {
      bright: [
        [176, 70, 52],
        [190, 75, 56],
      ],
      middle: [
        [205, 70, 34],
        [220, 68, 38],
      ],
      dark: [228, 55, 6],
    },
    radial: {
      core: [
        [165, 72, 62],
        [195, 80, 64],
      ],
      middle: [
        [210, 66, 32],
        [230, 60, 32],
      ],
      outer: [232, 50, 7],
    },
    ring: [
      [188, 80, 52],
      [222, 78, 60],
      [152, 70, 58],
    ],
    bloom: { body: "#2C6BD6", core: "#4FE3C1" },
    base: "#050B16",
    slam: "#05080F",
    shade: "#040A12",
    glow: "#5FE6D0",
    grain: 0.04,
  },
  orchid: {
    linear: {
      bright: [
        [338, 82, 66],
        [318, 80, 64],
      ],
      middle: [
        [280, 55, 36],
        [262, 58, 38],
      ],
      dark: [255, 50, 6],
    },
    radial: {
      core: [
        [330, 86, 72],
        [292, 80, 70],
      ],
      middle: [
        [290, 60, 36],
        [262, 62, 34],
      ],
      outer: [255, 50, 7],
    },
    ring: [
      [330, 80, 62],
      [270, 70, 62],
      [20, 90, 68],
    ],
    bloom: { body: "#8E4FE0", core: "#FF8FB8" },
    base: "#0D0716",
    slam: "#0A0812",
    shade: "#09060F",
    glow: "#FF8FC8",
    grain: 0.04,
  },
  film: {
    linear: {
      bright: [
        [34, 52, 60],
        [40, 54, 62],
      ],
      middle: [
        [18, 30, 30],
        [24, 28, 32],
      ],
      dark: [30, 20, 5],
    },
    radial: {
      core: [
        [38, 58, 66],
        [26, 52, 62],
      ],
      middle: [
        [16, 30, 28],
        [8, 28, 28],
      ],
      outer: [30, 18, 6],
    },
    ring: [
      [34, 52, 56],
      [12, 40, 46],
      [200, 24, 52],
    ],
    bloom: { body: "#A4573A", core: "#E8C07A" },
    base: "#0F0B07",
    slam: "#0B0906",
    shade: "#0C0805",
    glow: "#F0C987",
    grain: 0.13,
  },
} as const satisfies Record<string, GradientPalette>;

export type GradientPaletteId = keyof typeof GRADIENT_PALETTES;
