import { numberOption, textOption } from "../../format/option-builders";

export const gapDialContent = {
  label: textOption({
    label: "Dial label",
    help: "What you turned up, in a few words above the number: Posts a week, Hooks per video.",
    default: "",
    maxLength: 32,
  }),
  from: numberOption({
    label: "Start value",
    help: "Where the dial starts.",
    default: 3,
    min: -9999,
    max: 99999,
  }),
  to: numberOption({
    label: "End value",
    help: "Where you turn it to. The number ticks up and settles here while the blocks are pushed apart.",
    default: 7,
    min: -9999,
    max: 99999,
  }),
  unit: textOption({
    label: "Unit",
    help: "A short word after the number, like a week or %. Leave it empty for a bare number.",
    default: "",
    maxLength: 10,
  }),
  blocks: textOption({
    label: "Blocks",
    help: "Three to five short words, one per line, one block each. The first is drawn as the picked one.",
    default: "",
    maxLength: 80,
  }),
} as const;

export type GapDialContentSpecs = typeof gapDialContent;
