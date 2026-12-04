import { textOption } from "../../format/option-builders";

export const retypeContent = {
  stem: textOption({
    label: "Start of the line",
    help: "The words that stay, typed first. Leave it empty to correct the whole line.",
    default: "",
    maxLength: 40,
  }),
  wrong: textOption({
    label: "Word that gets deleted",
    help: "The plain or wrong ending, typed slowly and then backspaced. One to three words read best.",
    default: "",
    maxLength: 30,
  }),
  right: textOption({
    label: "Word that replaces it",
    help: "The real ending, typed fast with no hesitation and highlighted once it lands.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type RetypeContentSpecs = typeof retypeContent;
