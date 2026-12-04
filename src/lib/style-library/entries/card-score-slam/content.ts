import { textOption } from "../../format/option-builders";

export const scoreSlamContent = {
  number: textOption({
    label: "Number",
    help: "The one number you say with weight, like $12,400 or 300%. Long numbers get smaller to fit.",
    default: "",
    maxLength: 12,
  }),
  label: textOption({
    label: "Label",
    help: "A few words under the number that say what it counts. Leave it empty for none.",
    default: "",
    maxLength: 36,
  }),
} as const;

export type ScoreSlamContentSpecs = typeof scoreSlamContent;
