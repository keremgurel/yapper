import { textOption } from "../../format/option-builders";

export const letterCloseHookContent = {
  word: textOption({
    label: "Word",
    help: "One heavy word or a two word hook, like Introducing, Day one or Rule three. It arrives spread wide and closes up.",
    default: "",
    maxLength: 16,
  }),
  subline: textOption({
    label: "Sub line",
    help: "A short line that fades up under the word once it has closed, the thing you are introducing. Leave empty for none.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type LetterCloseContentSpecs = typeof letterCloseHookContent;
