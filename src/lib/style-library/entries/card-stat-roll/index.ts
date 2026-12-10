import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { statRollContent } from "./content";
import { statRollOptions } from "./options";
import { statRollRules } from "./rules";
import { StatRoll } from "./StatRoll";

export const statRoll = defineStyle({
  id: "cards.stat-roll",
  version: 1,
  name: "Stat roll",
  category: "cards",
  weight: "produced",
  cue: { moment: "number", when: "say a number worth remembering" },
  summary:
    "For a number you say inside a sentence, like up to 50x more reach: the number counts up huge and heavy while it pulls into focus, and the light words either side drift in out of blur.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 800])],
  options: statRollOptions,
  content: statRollContent,
  rules: statRollRules,
  gallery: "numbers",
  preview: {
    durationS: 4.5,
    posterS: 3,
    content: {
      before: "Up to",
      number: "50x",
      after: "more reach",
    },
  },
  Component: StatRoll,
});
