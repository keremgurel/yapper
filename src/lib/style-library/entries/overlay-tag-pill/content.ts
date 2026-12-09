import { textOption } from "../../format/option-builders";

export const tagPillContent = {
  tags: textOption({
    label: "Tags",
    help: "One per line, one to three of them, each a few words. The first is typed out and turns into the accent chip, like #deepwork; the others deal in beside it.",
    default: "",
    maxLength: 72,
  }),
} as const;

export type TagPillContentSpecs = typeof tagPillContent;
