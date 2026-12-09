import { textOption } from "../../format/option-builders";

export const weightPumpHookContent = {
  hook: textOption({
    label: "Hook line",
    help: "The opening line, best at four to seven words.",
    default: "",
    maxLength: 48,
  }),
  word: textOption({
    label: "Pumped word",
    help: "The one word you stress when you say the line. It must be in the hook; if it is not, the last word pumps.",
    default: "",
    maxLength: 16,
  }),
} as const;

export type WeightPumpContentSpecs = typeof weightPumpHookContent;
