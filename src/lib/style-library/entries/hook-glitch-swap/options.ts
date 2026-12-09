import { colorOption, numberOption } from "../../format/option-builders";

export const glitchSwapHookOptions = {
  textColor: colorOption({
    label: "Text colour",
    help: "The lead and the endings it glitches through.",
    default: "#FFFFFF",
  }),
  accent: colorOption({
    label: "Final word colour",
    help: "The ending it lands on.",
    default: "#5CF0C2",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the hook on the full frame. The default sits above the face.",
    default: 350,
    min: 220,
    max: 1650,
    unit: "px",
  }),
} as const;

export type GlitchSwapOptionSpecs = typeof glitchSwapHookOptions;
