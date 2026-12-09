import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { listRevealContent } from "./content";
import { ListReveal } from "./ListReveal";
import { listRevealOptions } from "./options";
import { listRevealRules } from "./rules";

export const listReveal = defineStyle({
  id: "cards.step-list",
  version: 1,
  name: "Step list",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "list",
    when: "walk through steps or tools",
    listen: ["second", "third", "step", "steps", "tools"],
  },
  summary:
    "For three to seven steps or tools said out loud, a list under the face whose rows come into focus one by one, with the one you mean highlighted.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 600, 700])],
  options: listRevealOptions,
  content: listRevealContent,
  rules: listRevealRules,
  gallery: "cards",
  preview: {
    durationS: 4,
    posterS: 3,
    content: {
      items:
        "Script | 10 min\nRecord | 3 takes\nCut | 15 min\nCaptions | auto\nPost | 6 pm",
      highlight: 1,
    },
  },
  Component: ListReveal,
});
