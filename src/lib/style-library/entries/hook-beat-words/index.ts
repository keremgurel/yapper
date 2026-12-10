import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { BeatWords } from "./BeatWords";
import { beatWordsContent } from "./content";
import { beatWordsOptions } from "./options";
import { beatWordsRules } from "./rules";

export const beatWordsHook = defineStyle({
  id: "hooks.beat-words",
  version: 1,
  name: "Beat words",
  category: "hooks",
  weight: "produced",
  cue: {
    moment: "list",
    when: "rattle off a few quick words",
    listen: ["fast", "cheap", "easy", "simple", "free"],
  },
  summary:
    "For a quick run of words like fast, cheap, yours: a full-screen beat where a column of words steps up into a pill and the pill and background change colour on every beat.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([300, 600, 700, 800])],
  options: beatWordsOptions,
  content: beatWordsContent,
  rules: beatWordsRules,
  gallery: "hooks",
  preview: {
    durationS: 140 / 30,
    posterS: 2.5,
    content: {
      lead: "Your next post is",
      words: "scripted\nfilmed\ncut\ncaptioned\nlive.",
    },
  },
  Component: BeatWords,
});
