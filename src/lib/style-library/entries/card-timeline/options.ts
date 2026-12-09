import { colorOption, numberOption } from "../../format/option-builders";

export const timelineCardOptions = {
  accent: colorOption({
    label: "Accent colour",
    help: "The line as it draws, the stop you are on and its date. Earlier stops fall back to grey.",
    default: "#FFB648",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the timeline card on the full frame. Around 1420 sits on the chest, around 400 above the head.",
    default: 1420,
    min: 320,
    max: 1600,
    unit: "px",
  }),
} as const;

export type TimelineOptionSpecs = typeof timelineCardOptions;
