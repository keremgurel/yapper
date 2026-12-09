import { colorOption, numberOption } from "../../format/option-builders";

export const weightPumpHookOptions = {
  textColor: colorOption({
    label: "Text colour",
    help: "Every word but the pumped one.",
    default: "#FFFFFF",
  }),
  accent: colorOption({
    label: "Pumped word colour",
    help: "The word that pumps from thin to heavy.",
    default: "#C9F25C",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the hook on the full frame. The default sits above the face.",
    default: 350,
    min: 220,
    max: 1650,
    unit: "px",
  }),
} as const;

export type WeightPumpOptionSpecs = typeof weightPumpHookOptions;
