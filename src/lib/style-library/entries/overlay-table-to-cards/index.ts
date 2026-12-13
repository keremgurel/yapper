import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { tableToCardsContent } from "./content";
import { tableToCardsOptions } from "./options";
import { tableToCardsRules } from "./rules";
import { TableToCards } from "./TableToCards";

export const tableToCards = defineStyle({
  id: "overlays.table-to-cards",
  version: 1,
  name: "Checklist to cards",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "list",
    when: "turn a plan into a list",
    listen: ["plan", "list", "todo", "week", "schedule", "checklist"],
  },
  summary:
    "For a plan that turned into content, like a to-do list that became your week: three to five checklist rows tick off one by one, then each flies up out of the list and lands as a card on a board.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 600, 700, 800])],
  options: tableToCardsOptions,
  content: tableToCardsContent,
  rules: tableToCardsRules,
  gallery: "product",
  preview: {
    durationS: 5,
    posterS: 4.6,
    content: {
      rows: "Write three hooks | Mon\nFilm the talking part | Tue\nCut the retakes | Wed\nCaption and post | Thu",
      boardTitle: "This week",
      listTitle: "Sunday plan",
      countLabel: "planned",
    },
  },
  Component: TableToCards,
});
