/**
 * One step of the cycle: a pill colour, the dark field behind it and the ink
 * on the pill. Pill and field are a matched pair, and every field in a set
 * is about as dark as the next, so a beat reads as a new look and not a flash.
 */
export interface BeatTheme {
  pill: string;
  field: string;
  ink: string;
}

export type PaletteId = "bright" | "pastel" | "neon";

export const PALETTES: Record<PaletteId, readonly BeatTheme[]> = {
  bright: [
    { pill: "#F2EDE4", field: "#16130F", ink: "#1A150F" },
    { pill: "#FF7A2F", field: "#1F0E0A", ink: "#2A0D02" },
    { pill: "#6E93FF", field: "#0B1230", ink: "#0A1238" },
    { pill: "#C6F24E", field: "#0F1A0A", ink: "#172406" },
    { pill: "#FF6FB1", field: "#220A1A", ink: "#33061D" },
    { pill: "#3FE0D0", field: "#061A1C", ink: "#032120" },
    { pill: "#FFD23F", field: "#14122E", ink: "#211904" },
  ],
  pastel: [
    { pill: "#E8E2D6", field: "#1A1815", ink: "#24201A" },
    { pill: "#F6C1A8", field: "#21140F", ink: "#3A1C10" },
    { pill: "#C7C0FF", field: "#13122A", ink: "#1E1748" },
    { pill: "#B5E6CF", field: "#0E1B16", ink: "#123326" },
    { pill: "#FFE2A0", field: "#1E1A0D", ink: "#3A2C08" },
    { pill: "#F5B6D0", field: "#211019", ink: "#3D1229" },
    { pill: "#B6D9F5", field: "#0E1722", ink: "#13304A" },
  ],
  neon: [
    { pill: "#E9FF3A", field: "#111305", ink: "#1C2200" },
    { pill: "#FF3D7F", field: "#16040C", ink: "#2B0011" },
    { pill: "#00E1FF", field: "#03131A", ink: "#002630" },
    { pill: "#FFB000", field: "#170E02", ink: "#2E1A00" },
    { pill: "#B46CFF", field: "#0F0619", ink: "#1D0638" },
    { pill: "#59FF8A", field: "#04140A", ink: "#002A10" },
    { pill: "#FF5A36", field: "#180604", ink: "#300800" },
  ],
};

export const themeAt = (palette: PaletteId, index: number): BeatTheme => {
  const set = PALETTES[palette] ?? PALETTES.bright;
  return set[((index % set.length) + set.length) % set.length];
};

/** How the word in the pill is set for each step, all in Inter: heavy, light, tracked capitals, semibold. */
export interface TypeVoice {
  weight: number;
  upper: boolean;
  /** Letter spacing as a share of the type size. */
  tracking: number;
}

const VOICES: readonly TypeVoice[] = [
  { weight: 800, upper: false, tracking: -0.035 },
  { weight: 300, upper: false, tracking: -0.03 },
  { weight: 700, upper: true, tracking: 0.01 },
  { weight: 600, upper: false, tracking: -0.04 },
];

export const voiceAt = (index: number): TypeVoice =>
  VOICES[((index % VOICES.length) + VOICES.length) % VOICES.length];

export const voicedText = (word: string, voice: TypeVoice): string =>
  voice.upper ? word.toUpperCase() : word;
