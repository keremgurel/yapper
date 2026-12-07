import { colorOption, numberOption } from "../../format/option-builders";

export const liveLineOptions = {
  cardColor: colorOption({
    label: "Card colour",
    help: "The glass card the chart sits on. Keep it dark so the glowing line shows.",
    default: "#0B1118",
  }),
  lineColor: colorOption({
    label: "Line colour",
    help: "The live line, its glow, the write head and the final value tag.",
    default: "#2DD4BF",
  }),
  spikeColor: colorOption({
    label: "Spike colour",
    help: "The burst in the middle, the readout while it jumps, and the axis top when the line breaks through it.",
    default: "#FBBF24",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the card on the full frame. Around 1440 sits on the chest, around 300 above the head.",
    default: 1440,
    min: 300,
    max: 1600,
    unit: "px",
  }),
} as const;

export type LiveLineOptionSpecs = typeof liveLineOptions;
