import { colorOption, numberOption } from "../../format/option-builders";

export const toggleHeroOptions = {
  controlColor: colorOption({
    label: "Control colour",
    help: "The pill the thumb slides along, and the words that are not picked.",
    default: "#16181F",
  }),
  thumbColor: colorOption({
    label: "Thumb colour",
    help: "The raised piece that slides to the picked option.",
    default: "#FFFFFF",
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The picked word, drawn on the thumb.",
    default: "#0E1116",
  }),
  accent: colorOption({
    label: "Accent colour",
    help: "The tick that pops up beside the picked word and the ring the click leaves.",
    default: "#FF5B2E",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the control on the full frame. The default sits above the face. Around 1400 puts it on the chest.",
    default: 300,
    min: 160,
    max: 1700,
    unit: "px",
  }),
} as const;

export type ToggleHeroOptionSpecs = typeof toggleHeroOptions;
