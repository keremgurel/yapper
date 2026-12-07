import { colorOption, numberOption } from "../../format/option-builders";

export const flipRevealOptions = {
  cardColor: colorOption({
    label: "Card colour",
    help: "The front of each card, where the label sits. Keep it dark so the flip reads as a turn from dark to light.",
    default: "#151A24",
  }),
  backColor: colorOption({
    label: "Back colour",
    help: "The back of each card, where the result lands. Keep it light.",
    default: "#FBF7F0",
  }),
  resultColor: colorOption({
    label: "Result colour",
    help: "The big result number on the back and the dot beside its label.",
    default: "#FF5A2E",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the row on the full frame. Around 1420 sits on the chest, below the face.",
    default: 1420,
    min: 1200,
    max: 1640,
    unit: "px",
  }),
} as const;

export type FlipRevealOptionSpecs = typeof flipRevealOptions;
