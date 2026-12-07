import { booleanOption, colorOption } from "../../format/option-builders";

export const spaceTourOptions = {
  background: colorOption({
    label: "Background colour",
    help: "The space the cards float in. It covers the whole frame while the tour plays.",
    default: "#0A0D14",
  }),
  cardColor: colorOption({
    label: "Card colour",
    help: "The face of every card. The text turns dark on a light card and white on a dark one.",
    default: "#171C27",
  }),
  accent: colorOption({
    label: "Accent colour",
    help: "The step numbers, the progress bar on each card, the glow behind them and the outline every card lights up with at the end.",
    default: "#FF8A3D",
  }),
  skim: booleanOption({
    label: "Skim in low",
    help: "The camera comes in low across each card, and its words hang above it with their shadows and drop into place as the camera rises.",
    default: false,
  }),
} as const;

export type SpaceTourOptionSpecs = typeof spaceTourOptions;
