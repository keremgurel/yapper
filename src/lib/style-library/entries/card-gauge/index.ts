import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { CardGauge } from "./CardGauge";
import { gaugeContent } from "./content";
import { gaugeOptions } from "./options";
import { gaugeRules } from "./rules";

export const cardGauge = defineStyle({
  id: "cards.gauge",
  version: 1,
  name: "Gauge",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "number",
    when: "say a number on a scale",
    listen: ["score", "rating", "percent"],
  },
  summary:
    "A dark glass gauge whose needle sweeps the full dial and falls back onto your number while the readout counts up, for one score or rate said out loud, like a 62% retention or an 8.4 out of 10.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 700, 800])],
  options: gaugeOptions,
  content: gaugeContent,
  rules: gaugeRules,
  gallery: "numbers",
  preview: {
    durationS: 4.7,
    posterS: 2.4,
    content: {
      value: "62",
      max: "100",
      suffix: "%",
      label: "Retention",
    },
  },
  Component: CardGauge,
});
