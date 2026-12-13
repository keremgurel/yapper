import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { ChipSelect } from "./ChipSelect";
import { chipSelectContent } from "./content";
import { chipSelectOptions } from "./options";
import { chipSelectRules } from "./rules";

export const chipSelect = defineStyle({
  id: "cards.chip-select",
  version: 1,
  name: "Chip select",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "choice",
    when: "pick between a few options",
    listen: ["or", "options", "choose", "pick"],
  },
  summary:
    "For two to six choices said out loud, option chips appear, one gets pressed and turns dark while the rest dim, then it moves up with the result, such as a price or an answer, rising below it.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 600, 700, 800])],
  options: chipSelectOptions,
  content: chipSelectContent,
  rules: chipSelectRules,
  gallery: "cards",
  preview: {
    durationS: 5.5,
    posterS: 2.6,
    content: {
      question: "Which plan would I buy?",
      choices: "Starter\nCreator\nPro studio\nTeam\nAgency",
      picked: 2,
      result: "$12 a month",
      note: "Two months free yearly",
    },
  },
  Component: ChipSelect,
});
