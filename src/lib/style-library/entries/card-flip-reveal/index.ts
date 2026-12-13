import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { flipRevealContent } from "./content";
import { FlipReveal } from "./FlipReveal";
import { flipRevealOptions } from "./options";
import { flipRevealRules } from "./rules";

export const flipReveal = defineStyle({
  id: "cards.flip-reveal",
  version: 1,
  name: "Flip reveal",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "list",
    when: "say what I did and what came of it",
    listen: ["result", "results", "outcome"],
  },
  summary:
    "Two to four cards on the chest turn over one after another, each showing what you did on the front and the result it got on the back, for three things and their numbers.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700, 800, 900])],
  options: flipRevealOptions,
  content: flipRevealContent,
  rules: flipRevealRules,
  gallery: "cards",
  preview: {
    durationS: 5,
    posterS: 1.85,
    content: {
      cards: "Shorter hooks | 2.4x\nCaptions on | +38%\nPosting daily | 12k",
    },
  },
  Component: FlipReveal,
});
