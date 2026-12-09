import { colorOption, numberOption } from "../../format/option-builders";

export const scanBracketOptions = {
  accent: colorOption({
    label: "Accent colour",
    help: "The corner brackets, the scan line and the label tag. A bright colour holds up over dark and light takes; the brackets carry a soft shadow either way.",
    default: "#5BE0FF",
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The phrase or number inside the brackets.",
    default: "#FFFFFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the brackets on the full frame. Around 1400 sits on the chest, around 340 above the head.",
    default: 1400,
    min: 220,
    max: 1700,
    unit: "px",
  }),
} as const;

export type ScanBracketOptionSpecs = typeof scanBracketOptions;
