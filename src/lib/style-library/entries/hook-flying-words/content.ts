import { textOption } from "../../format/option-builders";

export const flyingWordsContent = {
  title: textOption({
    label: "Hook",
    help: "The line that holds still in the middle while the words fly past.",
    default: "",
    maxLength: 60,
  }),
  keywords: textOption({
    label: "Words that fly past",
    help: "Separated by commas. Twelve to twenty-five short words read best; fewer are repeated.",
    default: "",
    maxLength: 400,
  }),
} as const;

export type FlyingWordsContentSpecs = typeof flyingWordsContent;
