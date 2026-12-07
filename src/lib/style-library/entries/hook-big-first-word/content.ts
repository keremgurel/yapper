import { textOption } from "../../format/option-builders";

export const bigFirstWordContent = {
  hook: textOption({
    label: "Hook line",
    help: "The opening line. Its first word fills the frame first, so make it short and strong, like Nobody, Stop or Three.",
    default: "",
    maxLength: 60,
  }),
  subline: textOption({
    label: "Sub line",
    help: "A smaller line that rises under the hook once it has settled. Leave empty for none.",
    default: "",
    maxLength: 70,
  }),
} as const;

export type BigFirstWordContentSpecs = typeof bigFirstWordContent;
