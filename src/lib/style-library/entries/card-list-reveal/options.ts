import { colorOption, numberOption } from "../../format/option-builders";

export const listRevealOptions = {
  rowColor: colorOption({
    label: "Row colour",
    help: "The surface of every row except the highlighted one. Text turns dark on light colours.",
    default: "#1C1D21",
  }),
  highlightColor: colorOption({
    label: "Highlight colour",
    help: "The surface and glow of the highlighted row. Text turns dark on light colours.",
    default: "#F7F6F2",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the list on the full frame. Keep it below the face.",
    default: 1420,
    min: 600,
    max: 1500,
    unit: "px",
  }),
} as const;

export type ListRevealOptionSpecs = typeof listRevealOptions;
