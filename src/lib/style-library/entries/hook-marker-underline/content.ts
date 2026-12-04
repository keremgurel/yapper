import { textOption } from "../../format/option-builders";

export const markerUnderlineContent = {
  title: textOption({
    label: "Title",
    help: "Your main point in one line. Up to about eight words reads best; it wraps on its own.",
    default: "",
    maxLength: 80,
  }),
  mark: textOption({
    label: "Underlined words",
    help: "The word or short phrase from the title that gets the marker. If it is not in the title, the last word is underlined.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type MarkerUnderlineContentSpecs = typeof markerUnderlineContent;
