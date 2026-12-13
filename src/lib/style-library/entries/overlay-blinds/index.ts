import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { Blinds } from "./Blinds";
import { blindsContent } from "./content";
import { blindsOptions } from "./options";
import { blindsRules } from "./rules";

export const blinds = defineStyle({
  id: "overlays.blinds",
  version: 1,
  name: "Blinds",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "cut",
    when: "move on to a new part",
    listen: ["chapter", "part"],
  },
  summary:
    "Put it over a cut: coloured slats flip shut across the take in a wave, hold on an optional chapter title, then flip open onto the next shot.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([800])],
  options: blindsOptions,
  content: blindsContent,
  rules: blindsRules,
  gallery: "transitions",
  preview: {
    durationS: 3.6,
    posterS: 1.0,
    content: {
      title: "Part two",
    },
  },
  Component: Blinds,
});
