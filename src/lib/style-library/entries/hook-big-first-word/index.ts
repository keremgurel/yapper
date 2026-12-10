import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { BigFirstWord } from "./BigFirstWord";
import { bigFirstWordContent } from "./content";
import { bigFirstWordOptions } from "./options";
import { bigFirstWordRules } from "./rules";

export const bigFirstWordHook = defineStyle({
  id: "hooks.big-first-word",
  version: 1,
  name: "Big first word",
  category: "hooks",
  weight: "produced",
  cue: { moment: "opening", when: "open the video" },
  summary:
    "For an opening line: its first word fills the screen above your face, then shrinks into place as the rest of the hook slides in around it and a sub line rises below.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 800])],
  options: bigFirstWordOptions,
  content: bigFirstWordContent,
  rules: bigFirstWordRules,
  gallery: "hooks",
  preview: {
    durationS: 3,
    posterS: 2,
    content: {
      hook: "Nobody watches past second three",
      subline: "So open on the payoff, explain it after",
    },
  },
  Component: BigFirstWord,
});
