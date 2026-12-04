import { textOption } from "../../format/option-builders";

export const gaugeContent = {
  value: textOption({
    label: "Value",
    help: "The number the needle settles on, like 62 or 8.4.",
    default: "",
    maxLength: 12,
  }),
  max: textOption({
    label: "Out of",
    help: "The top of the dial, like 100 or 10. Empty means 100.",
    default: "",
    maxLength: 12,
  }),
  suffix: textOption({
    label: "After the number",
    help: "A unit or a short tail, like % or /10. Leave it empty for none.",
    default: "",
    maxLength: 8,
  }),
  label: textOption({
    label: "Label",
    help: "What the number measures, under the readout.",
    default: "",
    maxLength: 28,
  }),
} as const;

export type GaugeContentSpecs = typeof gaugeContent;
