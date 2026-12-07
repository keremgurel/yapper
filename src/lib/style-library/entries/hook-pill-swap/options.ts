import { colorOption, numberOption } from "../../format/option-builders";

export const pillSwapOptions = {
  pillColor: colorOption({
    label: "Pill colour",
    help: "The rounded badge in the middle of the sentence that the words roll through.",
    default: "#FF6B2C",
  }),
  pillTextColor: colorOption({
    label: "Pill text colour",
    help: "The words rolling inside the pill.",
    default: "#FFFFFF",
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The words before and after the pill, and the faint next and previous words above and below it.",
    default: "#FFFFFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the sentence on the full frame. The default keeps it and the faint words above the face.",
    default: 300,
    min: 200,
    max: 1720,
    unit: "px",
  }),
} as const;

export type PillSwapOptionSpecs = typeof pillSwapOptions;
