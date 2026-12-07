import { textOption } from "../../format/option-builders";

export const orbitCarouselContent = {
  cards: textOption({
    label: "Cards",
    help: "One card per line, three to eight of them, as title | caption: Ring light | soft light from the front. The title sits on the card; the caption shows under the ring while that card is at the front.",
    default: "",
    maxLength: 480,
  }),
} as const;

export type OrbitCarouselContentSpecs = typeof orbitCarouselContent;
