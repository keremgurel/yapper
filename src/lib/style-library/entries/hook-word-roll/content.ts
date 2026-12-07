import { textOption } from "../../format/option-builders";

export const wordRollContent = {
  stem: textOption({
    label: "Sentence start",
    help: "The part that holds still, like: Speak to. Up to about 12 characters stays on one line with the words.",
    default: "",
    maxLength: 40,
  }),
  words: textOption({
    label: "Words",
    help: "One per line, three to six. Each rolls up into place about a second apart; the last line is where it lands. Words of similar length read best.",
    default: "",
    maxLength: 160,
  }),
} as const;

export type WordRollContentSpecs = typeof wordRollContent;
