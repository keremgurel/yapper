import { textOption } from "../../format/option-builders";

export const liveLineContent = {
  label: textOption({
    label: "Label",
    help: "What the line measures, over the readout, like Views this week.",
    default: "",
    maxLength: 32,
  }),
  value: textOption({
    label: "Final value",
    help: "Where the line ends, like 48.2K views or $12,480. Words after the number print smaller.",
    default: "",
    maxLength: 20,
  }),
  series: textOption({
    label: "Series",
    help: "The shape of the line as numbers separated by commas, oldest first. Only the shape is used: the last one becomes the final value. Empty draws a steady climb that takes off at the end.",
    default: "",
    maxLength: 200,
  }),
} as const;

export type LiveLineContentSpecs = typeof liveLineContent;
