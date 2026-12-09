import {
  booleanOption,
  colorOption,
  numberOption,
} from "../../format/option-builders";

export const wordmarkHookOptions = {
  textColor: colorOption({
    label: "Name colour",
    help: "The heavy first word and the tagline when there is no plate. On the plate they turn near black.",
    default: "#FFFFFF",
  }),
  accent: colorOption({
    label: "Accent colour",
    help: "The light second word and the typing caret. Pick one that reads on both the take and the plate.",
    default: "#FF6A2B",
  }),
  plate: booleanOption({
    label: "Light plate",
    help: "Sets the lockup on a frosted white plate with dark type, for a branded intro card. Off, it sits straight on the take.",
    default: false,
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the lockup on the full frame. The default sits above the face.",
    default: 380,
    min: 220,
    max: 1650,
    unit: "px",
  }),
} as const;

export type WordmarkOptionSpecs = typeof wordmarkHookOptions;
