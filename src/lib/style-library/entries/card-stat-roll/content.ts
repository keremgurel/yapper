import { textOption } from "../../format/option-builders";

export const statRollContent = {
  before: textOption({
    label: "Before",
    help: "A few light words before the number, like Up to or Over. Leave it empty for none.",
    default: "",
    maxLength: 16,
  }),
  number: textOption({
    label: "Number",
    help: "The number as you would write it, like 50x, $12,400, 3.5% or 1,000. It counts up from zero to this. Long numbers get smaller to fit.",
    default: "",
    maxLength: 10,
  }),
  after: textOption({
    label: "After",
    help: "A few light words after the number, like more reach or in sales. If the line runs long they drop under the number.",
    default: "",
    maxLength: 24,
  }),
} as const;

export type StatRollContentSpecs = typeof statRollContent;
