import { textOption } from "../../format/option-builders";

export const blindsContent = {
  title: textOption({
    label: "Title",
    help: "Written across the slats while they are closed, like a chapter title. Leave it empty for plain slats.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type BlindsContentSpecs = typeof blindsContent;
