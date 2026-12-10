import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { scoreSlamContent } from "./content";
import { scoreSlamOptions } from "./options";
import { scoreSlamRules } from "./rules";
import { ScoreSlam } from "./ScoreSlam";

export const scoreSlam = defineStyle({
  id: "cards.score-slam",
  version: 1,
  name: "Score slam",
  category: "cards",
  weight: "produced",
  cue: { moment: "number", when: "say one big number" },
  summary:
    "One big number slams down from in front of the camera with a shock ring and shards, then settles with a short label, for the single number you say with emphasis, like $12,400 in one month.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 900])],
  options: scoreSlamOptions,
  content: scoreSlamContent,
  rules: scoreSlamRules,
  gallery: "numbers",
  preview: {
    durationS: 4.5,
    posterS: 1.5,
    content: {
      number: "$12,400",
      label: "in one month",
    },
  },
  Component: ScoreSlam,
});
