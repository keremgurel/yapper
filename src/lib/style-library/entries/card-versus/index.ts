import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { versusContent } from "./content";
import { versusOptions } from "./options";
import { versusRules } from "./rules";
import { Versus } from "./Versus";

export const versusCard = defineStyle({
  id: "cards.versus",
  version: 1,
  name: "Versus",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "comparison",
    when: "compare two options",
    listen: ["vs", "versus", "instead", "than", "compared"],
  },
  summary:
    "For comparing two options, like index funds vs stock picking: two cards slam in from the sides and collide under a vs badge, then the winner lights up with a check while the other dims.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 800, 900])],
  options: versusOptions,
  content: versusContent,
  rules: versusRules,
  gallery: "cards",
  preview: {
    durationS: 4.5,
    posterS: 2.6,
    content: {
      leftTitle: "Index funds",
      leftDetail: "Set it and forget it",
      rightTitle: "Stock picking",
      rightDetail: "Hours of research a week",
      winner: "left",
    },
  },
  Component: Versus,
});
