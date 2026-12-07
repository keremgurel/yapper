import { colorOption, numberOption } from "../../format/option-builders";

export const dialCountdownOptions = {
  digitColor: colorOption({
    label: "Digit colour",
    help: "The numbers on the dial, your number and the line it lands in.",
    default: "#FFFFFF",
  }),
  accentColor: colorOption({
    label: "Accent colour",
    help: "The pointer, the marker over the dial and the last word of the line.",
    default: "#FF8A3D",
  }),
  dialColor: colorOption({
    label: "Dial colour",
    help: "The tick marks that turn with the numbers and the thin arc around them.",
    default: "#FFFFFF",
  }),
  height: numberOption({
    label: "Height",
    help: "The top of the dial on the full frame, where your number stops. The line lands just under it. Around 1240 keeps the face clear.",
    default: 1240,
    min: 1120,
    max: 1400,
    unit: "px",
  }),
} as const;

export type DialCountdownOptionSpecs = typeof dialCountdownOptions;
