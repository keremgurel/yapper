import { textOption } from "../../format/option-builders";

export const promptSendContent = {
  prompt: textOption({
    label: "Prompt",
    help: "What gets typed into the box, like Build a booking page for my coaching calls. Up to three lines.",
    default: "",
    maxLength: 90,
  }),
  placeholder: textOption({
    label: "Placeholder",
    help: "The grey hint in the empty box before typing starts. Leave it empty for none.",
    default: "Ask anything",
    maxLength: 32,
  }),
} as const;

export type PromptSendContentSpecs = typeof promptSendContent;
