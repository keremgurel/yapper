import { textOption } from "../../format/option-builders";

export const pillSwapContent = {
  before: textOption({
    label: "Text before the pill",
    help: "The words that sit to the left of the pill, like: Plan your. Keep it to two or three words so the line stays big.",
    default: "",
    maxLength: 24,
  }),
  words: textOption({
    label: "Pill words",
    help: "One per line, in order. Each rolls up into the pill and the pill stretches to fit it. Three to five words, the longest no more than twice the shortest.",
    default: "",
    maxLength: 160,
  }),
  after: textOption({
    label: "Text after the pill",
    help: "The words to the right of the pill, like: on Sunday. Can be left empty.",
    default: "",
    maxLength: 24,
  }),
} as const;

export type PillSwapContentSpecs = typeof pillSwapContent;
