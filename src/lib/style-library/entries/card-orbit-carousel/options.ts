import { colorOption, numberOption } from "../../format/option-builders";

export const orbitCarouselOptions = {
  cardColor: colorOption({
    label: "Card colour",
    help: "The face of every card on the ring. Dark reads best over a take; light cards get dark text.",
    default: "#1A1D26",
  }),
  highlightColor: colorOption({
    label: "Highlight colour",
    help: "The outline, number and glow of the card at the front, and the counter under the ring.",
    default: "#FFA43A",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the ring on the full frame. Around 1360 sits on the chest, below the face.",
    default: 1360,
    min: 1240,
    max: 1480,
    unit: "px",
  }),
} as const;

export type OrbitCarouselOptionSpecs = typeof orbitCarouselOptions;
