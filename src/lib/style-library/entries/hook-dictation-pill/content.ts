import { textOption } from "../../format/option-builders";

export const dictationPillContent = {
  line: textOption({
    label: "Line",
    help: "What types into the pill, as if spoken into a voice box. Up to about 50 characters stays on one or two lines.",
    default: "",
    maxLength: 60,
  }),
} as const;

export type DictationPillContentSpecs = typeof dictationPillContent;
