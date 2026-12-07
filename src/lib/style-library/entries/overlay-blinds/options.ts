import { colorOption, numberOption } from "../../format/option-builders";

export const blindsOptions = {
  slatColor: colorOption({
    label: "Slat colour",
    help: "The face of the slats that cover the take while they are closed.",
    default: "#3B3AE8",
  }),
  titleColor: colorOption({
    label: "Title colour",
    help: "The title written across the closed slats.",
    default: "#FFFFFF",
  }),
  slats: numberOption({
    label: "Slat count",
    help: "How many slats share the frame, top to bottom. More slats make a finer, faster looking wave.",
    default: 12,
    min: 8,
    max: 16,
    step: 1,
  }),
} as const;

export type BlindsOptionSpecs = typeof blindsOptions;
