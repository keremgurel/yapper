import { colorOption, numberOption } from "../../format/option-builders";

export const retypeOptions = {
  textColor: colorOption({
    label: "Text colour",
    help: "The typed line.",
    default: "#FFFFFF",
  }),
  accent: colorOption({
    label: "Caret and highlight colour",
    help: "The blinking caret and the highlight that sweeps under the word that replaces the deleted one.",
    default: "#FFD43B",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the line on the full frame. The default sits above the face.",
    default: 290,
    min: 200,
    max: 1700,
    unit: "px",
  }),
} as const;

export type RetypeOptionSpecs = typeof retypeOptions;
