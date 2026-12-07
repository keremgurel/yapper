import { textOption } from "../../format/option-builders";

export const funnelMergeContent = {
  sources: textOption({
    label: "Sources",
    help: "One per line, two to four short names. Each rides its own curve down into the result.",
    default: "",
    maxLength: 80,
  }),
  result: textOption({
    label: "Result",
    help: "The one big thing they added up to, like 1M views. Keep it short.",
    default: "",
    maxLength: 14,
  }),
  label: textOption({
    label: "Result label",
    help: "A short line under the result that inks in word by word. Leave it empty for none.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type FunnelMergeContentSpecs = typeof funnelMergeContent;
