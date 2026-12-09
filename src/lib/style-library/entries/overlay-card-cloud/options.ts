import { colorOption } from "../../format/option-builders";

export const cardCloudOptions = {
  background: colorOption({
    label: "Background colour",
    help: "The sky the cards fly through. It covers the whole frame while the scene plays; the planet under the horizon is a darker shade of it.",
    default: "#070A12",
  }),
  accent: colorOption({
    label: "Accent colour",
    help: "The horizon's glow and the charts, rings and switches on the cards.",
    default: "#5B8CFF",
  }),
  cardColor: colorOption({
    label: "Card colour",
    help: "The face of every app card. Their lines and numbers turn dark on a light card and white on a dark one.",
    default: "#F6F7FA",
  }),
} as const;

export type CardCloudOptionSpecs = typeof cardCloudOptions;
