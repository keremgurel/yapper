import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { timelineCardContent } from "./content";
import { timelineCardOptions } from "./options";
import { timelineCardRules } from "./rules";
import { Timeline } from "./Timeline";

export const timelineCard = defineStyle({
  id: "cards.timeline",
  version: 1,
  name: "Timeline",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "story",
    when: "tell the story in dates",
    listen: ["ago", "started", "later", "months", "years", "since"],
  },
  summary:
    "For telling a story in dates, like how you went from first post to quitting your job: a line draws across a card on the chest and the view follows it, stopping on each date as it pops up and lights in the accent.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 800])],
  options: timelineCardOptions,
  content: timelineCardContent,
  rules: timelineCardRules,
  gallery: "cards",
  preview: {
    durationS: 4.8,
    posterS: 3.9,
    content: {
      stops: [
        "2021 | Started posting",
        "2022 | First brand deal",
        "2023 | Quit my job",
        "2025 | 100k subscribers",
      ].join("\n"),
    },
  },
  Component: Timeline,
});
