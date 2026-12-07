import { textOption } from "../../format/option-builders";

export const ringWordsContent = {
  words: textOption({
    label: "Three words",
    help: "One per line, in order, like Faster, Cheaper, Yours. Exactly three: anything past the third is ignored. Short words of a similar length look best; the last one gets the shine.",
    default: "",
    maxLength: 60,
  }),
} as const;

export type RingWordsContentSpecs = typeof ringWordsContent;
