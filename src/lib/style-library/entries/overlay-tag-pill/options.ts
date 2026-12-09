import { colorOption, numberOption } from "../../format/option-builders";

export const tagPillOptions = {
  accent: colorOption({
    label: "Accent colour",
    help: "The solid chip the first tag turns into, the caret while it types and the dots on the other chips. A light, bright colour keeps the dark text on it readable.",
    default: "#C8F25C",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the chips on the full frame. The default sits above the face; around 1400 sits on the chest.",
    default: 360,
    min: 200,
    max: 1700,
    unit: "px",
  }),
} as const;

export type TagPillOptionSpecs = typeof tagPillOptions;
