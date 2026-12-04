import { colorOption, numberOption } from "../../format/option-builders";

export const dictationPillOptions = {
  glow: colorOption({
    label: "Glow colour",
    help: "The warm light inside the pill, behind it and on the voice button while it waits. It fades out as the line types.",
    default: "#D9643A",
  }),
  glowHighlight: colorOption({
    label: "Glow highlight",
    help: "The brightest end of the glow, at the right of the pill. A lighter tint of the glow colour reads best.",
    default: "#FFB070",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the pill on the full frame. The default sits above the face.",
    default: 300,
    min: 160,
    max: 1700,
    unit: "px",
  }),
} as const;

export type DictationPillOptionSpecs = typeof dictationPillOptions;
