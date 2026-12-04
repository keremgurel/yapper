import { textOption } from "../../format/option-builders";

export const flylineContent = {
  fromLabel: textOption({
    label: "From label",
    help: "What the first card counts, upper left. The line starts here.",
    default: "",
    maxLength: 24,
  }),
  fromValue: textOption({
    label: "From number",
    help: "The number on the first card.",
    default: "",
    maxLength: 12,
  }),
  toLabel: textOption({
    label: "To label",
    help: "What it led to, on the second card lower right. The line lands here.",
    default: "",
    maxLength: 24,
  }),
  toValue: textOption({
    label: "To number",
    help: "The number on the second card, the one that lights up.",
    default: "",
    maxLength: 12,
  }),
} as const;

export type FlylineContentSpecs = typeof flylineContent;
