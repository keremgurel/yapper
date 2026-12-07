import { colorOption, enumOption } from "../../format/option-builders";

export const gradientShiftOptions = {
  palette: enumOption({
    label: "Palette",
    help: "The colours the background moves through. Ember is coral and plum, Lagoon is teal and deep blue, Orchid is pink and violet, Film is warm amber with a soft film grain.",
    default: "orchid",
    choices: [
      { value: "ember", label: "Ember" },
      { value: "lagoon", label: "Lagoon" },
      { value: "orchid", label: "Orchid" },
      { value: "film", label: "Film" },
    ],
  }),
  titleColor: colorOption({
    label: "Title colour",
    help: "The colour every title line settles to. The last line glows in the palette's colour first.",
    default: "#FFFFFF",
  }),
} as const;

export type GradientShiftOptionSpecs = typeof gradientShiftOptions;
