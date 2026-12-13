import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { sourceCardContent } from "./content";
import { sourceCardOptions } from "./options";
import { sourceCardRules } from "./rules";
import { SourceCard } from "./SourceCard";

export const sourceCard = defineStyle({
  id: "cards.source-card",
  version: 1,
  name: "Source card",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "source",
    when: "cite a study or an article",
    listen: [
      "study",
      "research",
      "according",
      "article",
      "report",
      "paper",
      "survey",
    ],
  },
  summary:
    "For backing a claim with a study or article you mention: a paper card with the publisher, headline and quote rises tipped back and settles flat, then a marker sweeps across the key phrase.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 600, 700, 800])],
  options: sourceCardOptions,
  content: sourceCardContent,
  rules: sourceCardRules,
  gallery: "cards",
  preview: {
    durationS: 4.5,
    posterS: 2.2,
    content: {
      publisher: "Halden Sleep Review",
      date: "March 2024",
      headline: "Six hours of sleep is not enough, even if you feel fine",
      quote:
        "After two weeks of six-hour nights, people did as badly on focus tests as after a full night awake.",
      highlight: "a full night awake",
    },
  },
  Component: SourceCard,
});
