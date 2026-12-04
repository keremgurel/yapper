import { colorOption, numberOption } from "../../format/option-builders";

export const markerUnderlineOptions = {
  markerColor: colorOption({
    label: "Marker colour",
    help: "The ink of the stroke under the key word. A bright colour carries over video; the recipe's near black only works on a light frame.",
    default: "#FFC93C",
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The title, the underlined word included.",
    default: "#FFFFFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the title on the full frame. The default sits above the face.",
    default: 290,
    min: 200,
    max: 1700,
    unit: "px",
  }),
} as const;

export type MarkerUnderlineOptionSpecs = typeof markerUnderlineOptions;
