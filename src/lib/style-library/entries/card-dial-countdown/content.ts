import { textOption } from "../../format/option-builders";

export const dialCountdownContent = {
  number: textOption({
    label: "Number",
    help: "The number the dial stops on, as you say it: 5, 30, 1k or $9. The dial counts down to it.",
    default: "",
    maxLength: 4,
  }),
  line: textOption({
    label: "Line",
    help: "The words after the number, which fade in one by one. The last word takes the accent colour.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type DialCountdownContentSpecs = typeof dialCountdownContent;
