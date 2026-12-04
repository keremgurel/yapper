import { textOption } from "../../format/option-builders";

export const traceCircleContent = {
  label: textOption({
    label: "Label",
    help: 'A few words that pop up next to the circle once it closes, like "this one" or "$29". Leave it empty for none.',
    default: "",
    maxLength: 28,
  }),
} as const;

export type TraceCircleContentSpecs = typeof traceCircleContent;
