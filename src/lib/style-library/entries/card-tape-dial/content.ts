import { textOption } from "../../format/option-builders";

export const tapeDialContent = {
  value: textOption({
    label: "Value",
    help: "The number the tape lands on, digits only, like 7.5, 30 or 10,000. The marks on the tape are picked to suit it.",
    default: "",
    maxLength: 8,
  }),
  unit: textOption({
    label: "Unit",
    help: "A short unit beside the big value, like hours, kg or steps. Leave it empty for none.",
    default: "",
    maxLength: 10,
  }),
  label: textOption({
    label: "Label",
    help: "A few words under the tape that say what the value is, like of deep work a day.",
    default: "",
    maxLength: 32,
  }),
} as const;

export type TapeDialContentSpecs = typeof tapeDialContent;
