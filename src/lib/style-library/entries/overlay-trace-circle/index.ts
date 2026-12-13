import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { traceCircleContent } from "./content";
import { traceCircleOptions } from "./options";
import { traceCircleRules } from "./rules";
import { TraceCircle } from "./TraceCircle";

export const traceCircle = defineStyle({
  id: "overlays.trace-circle",
  version: 1,
  name: "Trace circle",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "product",
    when: "point at something on screen",
    listen: ["screenshot", "notice", "circled", "highlighted"],
  },
  summary:
    "For pointing at one thing on screen, like part of a screenshot, a product you hold up or a word on a slide: an ink line draws a circle around it and a short label pops up beside it.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([800])],
  options: traceCircleOptions,
  content: traceCircleContent,
  rules: traceCircleRules,
  gallery: "emphasis",
  preview: {
    durationS: 4.4,
    posterS: 2.4,
    options: { centerX: 918, centerY: 540, width: 190, height: 240 },
    content: { label: "this one" },
  },
  Component: TraceCircle,
});
