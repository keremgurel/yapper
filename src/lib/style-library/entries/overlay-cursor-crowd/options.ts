import {
  colorOption,
  enumOption,
  numberOption,
} from "../../format/option-builders";

export const cursorCrowdOptions = {
  palette: enumOption({
    label: "Cursor colours",
    help: "The set of five colours the cursors wear, one per person. Each person keeps their colour on the arrow, the name tag and the card.",
    default: "bright",
    choices: [
      { value: "bright", label: "Bright" },
      { value: "warm", label: "Warm" },
      { value: "cool", label: "Cool" },
    ],
  }),
  card: colorOption({
    label: "Card colour",
    help: "The card the typed line appears on. The text turns dark or light to stay readable.",
    default: "#FFFFFF",
  }),
  heightBias: numberOption({
    label: "Height",
    help: "Moves the card and the whole crowd up or down from the spot they gather on.",
    default: 0,
    min: -400,
    max: 400,
    unit: "px",
  }),
} as const;

export type CursorCrowdOptionSpecs = typeof cursorCrowdOptions;
