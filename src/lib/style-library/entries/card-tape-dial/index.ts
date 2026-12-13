import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { tapeDialContent } from "./content";
import { tapeDialOptions } from "./options";
import { tapeDialRules } from "./rules";
import { TapeDial } from "./TapeDial";

export const tapeDial = defineStyle({
  id: "cards.tape-dial",
  version: 1,
  name: "Tape dial",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "measure",
    when: "say an amount, like hours or steps",
    listen: ["hours", "minutes", "steps", "miles", "km", "calories", "kg"],
  },
  summary:
    "For a measured amount like 7.5 hours of sleep or 10,000 steps: a ruler tape flicks past a fixed pointer, brakes onto your value with a small overshoot, and the value lands big above it with a label below.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 800])],
  options: tapeDialOptions,
  content: tapeDialContent,
  rules: tapeDialRules,
  gallery: "numbers",
  preview: {
    durationS: 4,
    posterS: 2.6,
    content: {
      value: "7.5",
      unit: "hours",
      label: "of deep work a day",
    },
  },
  Component: TapeDial,
});
