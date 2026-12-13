import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { CardLiveLine } from "./CardLiveLine";
import { liveLineContent } from "./content";
import { liveLineOptions } from "./options";
import { liveLineRules } from "./rules";

export const liveLine = defineStyle({
  id: "cards.live-line",
  version: 1,
  name: "Live line",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "change",
    when: "talk about something taking off",
    listen: ["grew", "growth", "views", "spike", "took", "exploded", "blew"],
  },
  summary:
    "A dark glass live chart whose line is written at its right edge, bursts into a spike, then breaks the axis and lands on your final value with a tag, for a number that took off, like views this week or revenue this month.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 700, 800])],
  options: liveLineOptions,
  content: liveLineContent,
  rules: liveLineRules,
  gallery: "numbers",
  preview: {
    durationS: 6.4,
    posterS: 5.2,
    content: {
      label: "Views this week",
      value: "48.2K",
      series: "12, 15, 14, 18, 17, 21, 20, 24, 23, 27, 31, 90",
    },
  },
  Component: CardLiveLine,
});
