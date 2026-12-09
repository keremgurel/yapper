import { textOption } from "../../format/option-builders";

export const wordMaskHookContent = {
  word: textOption({
    label: "Big word",
    help: "One short, heavy word the colour moves through, like Compound, Focus or Leverage. Short words fill bigger.",
    default: "",
    maxLength: 12,
  }),
  line: textOption({
    label: "Line under it",
    help: "A smaller line that sets under the word once it has landed. Leave empty for the word alone.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type WordMaskContentSpecs = typeof wordMaskHookContent;
