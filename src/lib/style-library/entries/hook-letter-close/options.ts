import { colorOption, numberOption } from "../../format/option-builders";

export const letterCloseHookOptions = {
  textColor: colorOption({
    label: "Word colour",
    help: "The big word.",
    default: "#FFFFFF",
  }),
  accent: colorOption({
    label: "Sub line colour",
    help: "The line under the word, the only other colour on screen.",
    default: "#FF9152",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the word and sub line on the full frame. The default sits above the face.",
    default: 360,
    min: 220,
    max: 1650,
    unit: "px",
  }),
} as const;

export type LetterCloseOptionSpecs = typeof letterCloseHookOptions;
