import { numberOption, textOption } from "../../format/option-builders";

export const chipSelectContent = {
  question: textOption({
    label: "Question",
    help: "One short line above the chips. It moves out of the way when the pick is made. Leave it empty for none.",
    default: "",
    maxLength: 48,
  }),
  choices: textOption({
    label: "Options",
    help: "One option per line, two to six of them. Short names read best: a word or three each.",
    default: "",
    maxLength: 200,
  }),
  picked: numberOption({
    label: "Picked option",
    help: "Which option gets pressed, counting from 1.",
    default: 1,
    min: 1,
    max: 6,
  }),
  result: textOption({
    label: "Result",
    help: "The big line that rises under the picked chip, for example a price or the answer: $12 a month.",
    default: "",
    maxLength: 24,
  }),
  note: textOption({
    label: "Note",
    help: "A small pill that pops in under the result. Leave it empty for none.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type ChipSelectContentSpecs = typeof chipSelectContent;
