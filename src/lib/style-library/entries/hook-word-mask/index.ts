import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { WordMask } from "./WordMask";
import { wordMaskHookContent } from "./content";
import { wordMaskHookOptions } from "./options";
import { wordMaskHookRules } from "./rules";

export const wordMaskHook = defineStyle({
  id: "hooks.word-mask",
  version: 1,
  name: "Word mask",
  category: "hooks",
  weight: "produced",
  cue: { moment: "claim", when: "lean on one word" },
  summary:
    "For one word you want to glow: a huge heavy word above your face becomes a window onto a slowly moving bright gradient, settling from a little too big, with a smaller line set under it.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 900])],
  options: wordMaskHookOptions,
  content: wordMaskHookContent,
  rules: wordMaskHookRules,
  gallery: "hooks",
  preview: {
    durationS: 4.5,
    posterS: 2.8,
    content: { word: "Compound", line: "Small habits, huge returns" },
  },
  Component: WordMask,
});
