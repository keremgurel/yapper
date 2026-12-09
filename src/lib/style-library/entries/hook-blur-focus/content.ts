import { textOption } from "../../format/option-builders";

export const blurFocusHookContent = {
  hook: textOption({
    label: "Hook line",
    help: "The opening line, best at three to six words. Its first word racks into focus on its own, so lead with the strongest one, like Most, Stop or Nobody.",
    default: "",
    maxLength: 48,
  }),
} as const;

export type BlurFocusContentSpecs = typeof blurFocusHookContent;
