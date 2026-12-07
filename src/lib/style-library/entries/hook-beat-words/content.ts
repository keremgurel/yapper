import { textOption } from "../../format/option-builders";

export const beatWordsContent = {
  lead: textOption({
    label: "Lead line",
    help: "Optional. Holds still above the pill, like: Your next post is. Leave it empty for the words alone.",
    default: "",
    maxLength: 40,
  }),
  words: textOption({
    label: "Words",
    help: "One per line, three to seven. The first sits in the pill and each beat steps to the next; it stops on the last.",
    default: "",
    maxLength: 160,
  }),
} as const;

export type BeatWordsContentSpecs = typeof beatWordsContent;
