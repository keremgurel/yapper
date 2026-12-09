import { colorOption, numberOption } from "../../format/option-builders";

export const sheenSweepOptions = {
  accent: colorOption({
    label: "Accent colour",
    help: "The chip inside the plate, the glow that breathes behind it and the thin light along its bottom edge.",
    default: "#FF9A3D",
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The claim on the plate. It sits a touch dimmer at rest and goes full strength while the light crosses it.",
    default: "#FFFFFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the plate on the full frame. Around 1400 sits on the chest, around 340 above the head.",
    default: 1400,
    min: 200,
    max: 1700,
    unit: "px",
  }),
} as const;

export type SheenSweepOptionSpecs = typeof sheenSweepOptions;
