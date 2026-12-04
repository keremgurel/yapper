import { colorOption, numberOption } from "../../format/option-builders";

export const pillSlotOptions = {
  pillColor: colorOption({
    label: "Pill colour",
    help: "The badge each word rolls through. A light pill with dark words reads best over a take.",
    default: "#FFFFFF",
  }),
  pillTextColor: colorOption({
    label: "Pill text colour",
    help: "The words inside the pill.",
    default: "#15171D",
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The fixed start of the sentence and the word it lands on.",
    default: "#FFFFFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the pill on the full frame. The sentence sits above it, so the default keeps both above the face.",
    default: 340,
    min: 260,
    max: 1700,
    unit: "px",
  }),
} as const;

export type PillSlotOptionSpecs = typeof pillSlotOptions;
