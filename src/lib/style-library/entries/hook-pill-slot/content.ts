import { textOption } from "../../format/option-builders";

export const pillSlotContent = {
  stem: textOption({
    label: "Sentence start",
    help: "The part that holds still, like: I make videos about. Up to about 30 characters stays on two lines.",
    default: "",
    maxLength: 50,
  }),
  words: textOption({
    label: "Words",
    help: "One per line. Each rolls through the pill for 0.7 seconds; the last line is where the sentence lands. Three to seven of similar length read best.",
    default: "",
    maxLength: 240,
  }),
} as const;

export type PillSlotContentSpecs = typeof pillSlotContent;
