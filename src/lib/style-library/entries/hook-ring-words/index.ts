import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { ringWordsContent } from "./content";
import { ringWordsOptions } from "./options";
import { RingWords } from "./RingWords";
import { ringWordsRules } from "./rules";

export const ringWordsHook = defineStyle({
  id: "hooks.ring-words",
  version: 1,
  name: "Ring words",
  category: "hooks",
  weight: "produced",
  cue: {
    moment: "list",
    when: "name three quick benefits",
    listen: ["faster", "cheaper", "easier", "better", "simpler"],
  },
  summary:
    "For three quick benefit words like Faster, Cheaper, Yours: each one takes its turn above your face with its own rings, and the last gets a metal shine.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([800])],
  options: ringWordsOptions,
  content: ringWordsContent,
  rules: ringWordsRules,
  gallery: "hooks",
  preview: {
    durationS: 6.3,
    posterS: 3.6,
    content: {
      words: "Shorter.\nSharper.\nYours.",
    },
  },
  Component: RingWords,
});
