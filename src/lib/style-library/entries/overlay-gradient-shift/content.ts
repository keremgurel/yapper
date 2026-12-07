import { textOption } from "../../format/option-builders";

export const gradientShiftContent = {
  lines: textOption({
    label: "Title lines",
    help: "Up to three short lines, one per line. They take turns in the same spot, and the last one lands after the screen goes dark. Leave it empty for the moving background alone.",
    default: "",
    maxLength: 120,
  }),
} as const;

export type GradientShiftContentSpecs = typeof gradientShiftContent;
