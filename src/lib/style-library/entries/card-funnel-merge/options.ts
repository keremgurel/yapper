import { colorOption, numberOption } from "../../format/option-builders";

export const funnelMergeOptions = {
  panel: colorOption({
    label: "Panel colour",
    help: "The rounded panel the funnel sits on over the take. Keep it dark so the curves and packets show.",
    default: "#101116",
  }),
  chip: colorOption({
    label: "Chip colour",
    help: "The source chips and the result card. The text turns dark or white to stay readable on it.",
    default: "#F6F4F0",
  }),
  accent: colorOption({
    label: "Accent colour",
    help: "The packets gliding down the curves and the ring sent out when the sources merge.",
    default: "#FF7A3D",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the panel on the full frame. On the chest by default; about 330 puts it above the head.",
    default: 1420,
    min: 320,
    max: 1600,
    unit: "px",
  }),
} as const;

export type FunnelMergeOptionSpecs = typeof funnelMergeOptions;
