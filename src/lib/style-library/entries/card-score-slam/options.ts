import { colorOption, numberOption } from "../../format/option-builders";

export const scoreSlamOptions = {
  numberColor: colorOption({
    label: "Number colour",
    help: "The big number. The label under it takes the same colour, softer.",
    default: "#FFFFFF",
  }),
  burstColor: colorOption({
    label: "Burst colour",
    help: "The glow of the shock ring, the gold shards and sparks, the line under the number and the card's top edge.",
    default: "#E3C27A",
  }),
  cardColor: colorOption({
    label: "Card colour",
    help: "The card the number sits on. Keep it dark so a white number reads over any take.",
    default: "#16171B",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the card on the full frame. Around 300 sits above the head, around 1400 on the chest.",
    default: 300,
    min: 260,
    max: 1560,
    unit: "px",
  }),
} as const;

export type ScoreSlamOptionSpecs = typeof scoreSlamOptions;
