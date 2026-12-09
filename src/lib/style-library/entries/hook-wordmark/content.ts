import { textOption } from "../../format/option-builders";

export const wordmarkHookContent = {
  first: textOption({
    label: "First word",
    help: "The heavy half of the show or series name, like Founder or Money. It lands first.",
    default: "",
    maxLength: 14,
  }),
  second: textOption({
    label: "Second word",
    help: "The light half, in the accent colour, typed on letter by letter after the first lands, like fridays or notes.",
    default: "",
    maxLength: 14,
  }),
  tagline: textOption({
    label: "Tagline",
    help: "A small line under the name, like the episode or what the series is about. Leave empty for none.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type WordmarkContentSpecs = typeof wordmarkHookContent;
