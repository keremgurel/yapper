import { colorOption, numberOption } from "../../format/option-builders";

export const gapDialOptions = {
  blockColor: colorOption({
    label: "Block colour",
    help: "The blocks behind your words. The first block stays light as the picked one.",
    default: "#23252D",
  }),
  accent: colorOption({
    label: "Accent colour",
    help: "The spacing marks, the value badges, the ruler needle and the number while it turns.",
    default: "#FF8A3D",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the dial on the full frame. The default sits below the face. Around 260 puts it above the head.",
    default: 1320,
    min: 230,
    max: 1690,
    unit: "px",
  }),
} as const;

export type GapDialOptionSpecs = typeof gapDialOptions;
