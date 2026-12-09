import {
  booleanOption,
  colorOption,
  numberOption,
} from "../../format/option-builders";

export const sourceCardOptions = {
  accent: colorOption({
    label: "Highlight colour",
    help: "The marker that sweeps across the key phrase of the quote. A light, bright colour keeps the dark words on it readable.",
    default: "#FFD84A",
  }),
  backCard: booleanOption({
    label: "Second card behind",
    help: "A second, blank source peeking out behind the first, for when there is more than one study saying the same thing.",
    default: true,
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the card on the full frame. Around 1380 sits on the chest; above about 1200 it covers the face.",
    default: 1380,
    min: 400,
    max: 1560,
    unit: "px",
  }),
} as const;

export type SourceCardOptionSpecs = typeof sourceCardOptions;
