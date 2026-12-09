import { colorOption, numberOption } from "../../format/option-builders";

export const outlineFillHookOptions = {
  accent: colorOption({
    label: "Fill colour",
    help: "The outline and the colour that floods up into the big word.",
    default: "#FFC93C",
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The rest of the line under the big word.",
    default: "#FFFFFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the word and the line under it on the full frame. The default sits above the face.",
    default: 360,
    min: 220,
    max: 1650,
    unit: "px",
  }),
} as const;

export type OutlineFillOptionSpecs = typeof outlineFillHookOptions;
