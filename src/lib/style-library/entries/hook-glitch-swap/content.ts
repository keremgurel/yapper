import { textOption } from "../../format/option-builders";

export const glitchSwapHookContent = {
  lead: textOption({
    label: "Lead",
    help: "The start of the line, which holds still, like This changed my or Stop wasting your.",
    default: "",
    maxLength: 32,
  }),
  words: textOption({
    label: "Words",
    help: "Two to four endings, separated by commas. The line glitches through them and lands on the last one, so put the real answer last.",
    default: "",
    maxLength: 60,
  }),
} as const;

export type GlitchSwapContentSpecs = typeof glitchSwapHookContent;
