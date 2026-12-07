import { colorOption, numberOption } from "../../format/option-builders";

export const wordRollOptions = {
  textColor: colorOption({
    label: "Text colour",
    help: "The start of the sentence. The rolling words are a grey made from it.",
    default: "#FFFFFF",
  }),
  accentColor: colorOption({
    label: "Accent colour",
    help: "The colour the middle word turns as it lands.",
    default: "#FFB23F",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the word that lands, on the full frame. The default keeps the reel above the face.",
    default: 300,
    min: 200,
    max: 1700,
    unit: "px",
  }),
} as const;

export type WordRollOptionSpecs = typeof wordRollOptions;
