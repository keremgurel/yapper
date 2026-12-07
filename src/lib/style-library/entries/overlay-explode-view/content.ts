import { textOption } from "../../format/option-builders";

export const explodeViewContent = {
  layers: textOption({
    label: "Layers",
    help: "One label per line, up to four, top layer first. Add a short note after a vertical bar: Script | one page, read out loud.",
    default: "",
    maxLength: 200,
  }),
  title: textOption({
    label: "Closing line",
    help: "Rises above the phone once the layers snap back together. Leave it empty for none.",
    default: "",
    maxLength: 50,
  }),
} as const;

export type ExplodeViewContentSpecs = typeof explodeViewContent;
