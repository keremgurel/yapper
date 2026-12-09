import { textOption } from "../../format/option-builders";

export const sourceCardContent = {
  publisher: textOption({
    label: "Publisher",
    help: "Where it was published, like the journal, site or paper. Its first letter goes in the little badge.",
    default: "",
    maxLength: 36,
  }),
  date: textOption({
    label: "Date",
    help: "When it came out, like March 2024. Leave it empty for none.",
    default: "",
    maxLength: 20,
  }),
  headline: textOption({
    label: "Headline",
    help: "The article or study title, shortened to what you are saying about it. Up to about ten words reads best.",
    default: "",
    maxLength: 90,
  }),
  quote: textOption({
    label: "Quote",
    help: "The line from it you are citing, one or two sentences.",
    default: "",
    maxLength: 160,
  }),
  highlight: textOption({
    label: "Highlighted phrase",
    help: "The few words of the quote that get the marker. If they are not in the quote, nothing is highlighted.",
    default: "",
    maxLength: 60,
  }),
} as const;

export type SourceCardContentSpecs = typeof sourceCardContent;
