import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { dialCountdownContent } from "./content";
import { DialCountdown } from "./DialCountdown";
import { dialCountdownOptions } from "./options";
import { dialCountdownRules } from "./rules";

export const dialCountdown = defineStyle({
  id: "cards.dial-countdown",
  version: 1,
  name: "Dial countdown",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "number",
    when: "count down to a number",
    listen: ["days", "countdown", "left", "until"],
  },
  summary:
    "Numbers sweep past on a big dial and brake on the one you say, which drops into the start of your line, for a number like 5 launches or day 30.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([800])],
  options: dialCountdownOptions,
  content: dialCountdownContent,
  rules: dialCountdownRules,
  gallery: "numbers",
  preview: {
    durationS: 4,
    posterS: 0.9,
    content: {
      number: "5",
      line: "minutes a day on camera",
    },
  },
  Component: DialCountdown,
});
