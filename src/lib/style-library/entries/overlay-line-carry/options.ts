import { colorOption, numberOption } from "../../format/option-builders";

export const lineCarryOptions = {
  lineColor: colorOption({
    label: "Line colour",
    help: "The progress bar, the line it runs into and the frame it draws. Keep it in contrast with the card colour.",
    default: "#FFFFFF",
  }),
  cardColor: colorOption({
    label: "Card colour",
    help: "The progress card. Its text turns dark or light to stay readable.",
    default: "#14161C",
  }),
  penColor: colorOption({
    label: "Pen colour",
    help: "The dot at the tip of the line and the check when the bar is full. The one accent on screen.",
    default: "#C4552D",
  }),
  lineY: numberOption({
    label: "Height",
    help: "Where the line runs across the frame. The card sits on it and the frame stands on it, both above the face.",
    default: 470,
    min: 400,
    max: 1700,
    unit: "px",
  }),
} as const;

export type LineCarryOptionSpecs = typeof lineCarryOptions;
