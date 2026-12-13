import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { cardStackContent } from "./content";
import { CardStack } from "./CardStack";
import { cardStackOptions } from "./options";
import { cardStackRules } from "./rules";

export const cardStack = defineStyle({
  id: "cards.card-stack",
  version: 1,
  name: "Card stack",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "list",
    when: "list a few things",
    listen: ["things", "ways", "tips", "reasons", "mistakes"],
  },
  summary:
    "A short list dealt up as cards into a stack that fans out, with the middle card lifted at the end.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 700, 800])],
  options: cardStackOptions,
  content: cardStackContent,
  rules: cardStackRules,
  gallery: "cards",
  preview: {
    durationS: 4.5,
    posterS: 3.9,
    content: {
      cards:
        "Script | one page, out loud\nRecord | three takes max\nCut | drop the retakes\nCaption | two words at a time\nPost | same time daily",
      title: "My whole workflow",
    },
  },
  Component: CardStack,
});
