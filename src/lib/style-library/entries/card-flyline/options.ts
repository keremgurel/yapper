import { colorOption, numberOption } from "../../format/option-builders";

export const flylineOptions = {
  cardColor: colorOption({
    label: "Card colour",
    help: "The glass both cards are made of. Keep it dark so the line's glow shows.",
    default: "#12141C",
  }),
  glowColor: colorOption({
    label: "Glow colour",
    help: "The light around the line, the landing card's outline and the glow behind it.",
    default: "#808AFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the two cards on the full frame. Around 1380 sits on the chest, around 420 above the head.",
    default: 1380,
    min: 400,
    max: 1560,
    unit: "px",
  }),
} as const;

export type FlylineOptionSpecs = typeof flylineOptions;
