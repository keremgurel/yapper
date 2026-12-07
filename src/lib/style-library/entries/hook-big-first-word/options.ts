import { colorOption, numberOption } from "../../format/option-builders";

export const bigFirstWordOptions = {
  textColor: colorOption({
    label: "Text colour",
    help: "The hook line once it has assembled. The sub line uses a softer shade of it.",
    default: "#FFFFFF",
  }),
  accent: colorOption({
    label: "First word colour",
    help: "The big first word, the one that fills the frame before the line grows around it.",
    default: "#FFD24A",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the settled hook and sub line on the full frame. The default sits above the face.",
    default: 290,
    min: 220,
    max: 1650,
    unit: "px",
  }),
} as const;

export type BigFirstWordOptionSpecs = typeof bigFirstWordOptions;
