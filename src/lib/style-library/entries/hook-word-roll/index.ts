import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { wordRollContent } from "./content";
import { wordRollOptions } from "./options";
import { wordRollRules } from "./rules";
import { WordRoll } from "./WordRoll";

export const wordRollHook = defineStyle({
  id: "hooks.word-roll",
  version: 1,
  name: "Word roll",
  category: "hooks",
  weight: "produced",
  cue: { moment: "opening", when: "say who this video is for" },
  summary:
    "For a hook that lists who or what a video is for: the last word of a short sentence rolls up through your options like a drum and lands in the accent colour.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([800])],
  options: wordRollOptions,
  content: wordRollContent,
  rules: wordRollRules,
  gallery: "hooks",
  preview: {
    durationS: 5.1,
    posterS: 3.9,
    content: {
      stem: "Speak to",
      words: "Founders\nParents\nRunners\nOne person",
    },
  },
  Component: WordRoll,
});
