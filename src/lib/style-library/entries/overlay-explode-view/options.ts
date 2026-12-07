import { colorOption } from "../../format/option-builders";

export const explodeViewOptions = {
  background: colorOption({
    label: "Background colour",
    help: "Fills the whole frame behind the phone while the scene plays. Text switches between light and dark to stay readable on it.",
    default: "#101218",
  }),
  accent: colorOption({
    label: "Accent colour",
    help: "The guide lines, the numbers, the dashed slots under each layer and the highlights in the drawn app.",
    default: "#FF7A45",
  }),
} as const;

export type ExplodeViewOptionSpecs = typeof explodeViewOptions;
