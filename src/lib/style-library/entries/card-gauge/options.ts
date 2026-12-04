import { colorOption, numberOption } from "../../format/option-builders";

export const gaugeOptions = {
  dialColor: colorOption({
    label: "Dial colour",
    help: "The glass card the gauge sits on. Keep it dark so the needle and the lit ticks show.",
    default: "#16181E",
  }),
  needleColor: colorOption({
    label: "Needle colour",
    help: "The needle, the arc that follows it and the hub.",
    default: "#F59E0B",
  }),
  zoneColor: colorOption({
    label: "Top zone colour",
    help: "The last sixth of the dial, like a redline.",
    default: "#EF4444",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the card on the full frame. Around 1420 sits on the chest, around 300 above the head.",
    default: 1420,
    min: 300,
    max: 1600,
    unit: "px",
  }),
} as const;

export type GaugeOptionSpecs = typeof gaugeOptions;
