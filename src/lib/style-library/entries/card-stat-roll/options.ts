import { colorOption, numberOption } from "../../format/option-builders";

export const statRollOptions = {
  numberColor: colorOption({
    label: "Number colour",
    help: "The big counting number. White reads over any take; an accent colour works when the words stay white.",
    default: "#FFFFFF",
  }),
  wordColor: colorOption({
    label: "Words colour",
    help: "The light words before and after the number.",
    default: "#F2F3F7",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the line on the full frame. Around 360 sits above the head, around 1400 on the chest.",
    default: 1400,
    min: 260,
    max: 1600,
    unit: "px",
  }),
} as const;

export type StatRollOptionSpecs = typeof statRollOptions;
