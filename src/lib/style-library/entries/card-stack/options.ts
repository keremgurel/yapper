import {
  booleanOption,
  colorOption,
  enumOption,
  numberOption,
} from "../../format/option-builders";

export const cardStackOptions = {
  surface: enumOption({
    label: "Cards",
    default: "light",
    choices: [
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
    ],
  }),
  accent: colorOption({
    label: "Accent",
    help: "The picked card's face and outline.",
    default: "#3D63FF",
  }),
  pick: booleanOption({
    label: "Pick the middle card",
    help: "After the fan opens, the middle card lifts out with an outline and a sheen. With an even number of cards the one right of centre is picked.",
    default: true,
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the stack on the full frame.",
    default: 1390,
    min: 500,
    max: 1500,
    unit: "px",
  }),
} as const;

export type CardStackOptionSpecs = typeof cardStackOptions;
