import { textOption } from "../../format/option-builders";

export const outlineFillHookContent = {
  word: textOption({
    label: "Big word",
    help: "The one word that gets drawn and filled, like Discipline, Compound or Cash. Short words fill bigger.",
    default: "",
    maxLength: 14,
  }),
  rest: textOption({
    label: "Rest of the line",
    help: "The rest of the hook, set in plain white under the big word. Leave empty for the word alone.",
    default: "",
    maxLength: 44,
  }),
} as const;

export type OutlineFillContentSpecs = typeof outlineFillHookContent;
