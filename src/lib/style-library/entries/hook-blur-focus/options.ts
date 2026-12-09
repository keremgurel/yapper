import { colorOption, numberOption } from "../../format/option-builders";

export const blurFocusHookOptions = {
  textColor: colorOption({
    label: "Text colour",
    help: "Every word of the hook but the last.",
    default: "#FFFFFF",
  }),
  accent: colorOption({
    label: "Last word colour",
    help: "The last word, the payoff the line lands on. Set it to the text colour for an all white hook.",
    default: "#A8D4FF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the settled hook on the full frame. The default sits above the face.",
    default: 340,
    min: 220,
    max: 1650,
    unit: "px",
  }),
} as const;

export type BlurFocusOptionSpecs = typeof blurFocusHookOptions;
