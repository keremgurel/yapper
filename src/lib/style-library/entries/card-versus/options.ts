import { colorOption, numberOption } from "../../format/option-builders";

export const versusOptions = {
  accent: colorOption({
    label: "Winner colour",
    help: "The outline, glow and check on the side that wins. Nothing else uses it.",
    default: "#4ADE80",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the two cards on the full frame. Around 1400 sits on the chest, around 380 above the head.",
    default: 1400,
    min: 300,
    max: 1600,
    unit: "px",
  }),
} as const;

export type VersusOptionSpecs = typeof versusOptions;
