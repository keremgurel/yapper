import { colorOption, numberOption } from "../../format/option-builders";

export const wordMaskHookOptions = {
  from: colorOption({
    label: "Gradient colour one",
    help: "One end of the light moving through the word.",
    default: "#6FE3FF",
  }),
  to: colorOption({
    label: "Gradient colour two",
    help: "The other end. Two colours close on the colour wheel blend cleanest.",
    default: "#8C6BFF",
  }),
  textColor: colorOption({
    label: "Line colour",
    help: "The smaller line under the word.",
    default: "#FFFFFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the word and the line under it on the full frame. The default sits above the face.",
    default: 360,
    min: 220,
    max: 1650,
    unit: "px",
  }),
} as const;

export type WordMaskOptionSpecs = typeof wordMaskHookOptions;
