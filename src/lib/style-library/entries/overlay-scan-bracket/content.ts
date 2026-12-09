import { textOption } from "../../format/option-builders";

export const scanBracketContent = {
  focus: textOption({
    label: "Phrase or number",
    help: "The short thing the brackets lock onto, like 3x more reach or $4,200. Shorter is bigger; it stays on one line.",
    default: "",
    maxLength: 22,
  }),
  tag: textOption({
    label: "Tag",
    help: "A label of one to three words that pops at the top left bracket, like Key point. Leave it empty for none.",
    default: "",
    maxLength: 20,
  }),
} as const;

export type ScanBracketContentSpecs = typeof scanBracketContent;
