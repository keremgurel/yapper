import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { pillSwapContent } from "./content";
import { pillSwapOptions } from "./options";
import { PillSwap } from "./PillSwap";
import { pillSwapRules } from "./rules";

export const pillSwapHook = defineStyle({
  id: "hooks.pill-swap",
  version: 1,
  name: "Pill swap",
  category: "hooks",
  weight: "produced",
  cue: { moment: "opening", when: "open with a line that has a blank in it" },
  summary:
    "For a one line hook with a blank in the middle, like Plan your ___ on Sunday: the word in the pill rolls through your list and the pill stretches to fit each one, pushing the sentence apart.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700, 800])],
  options: pillSwapOptions,
  content: pillSwapContent,
  rules: pillSwapRules,
  gallery: "hooks",
  preview: {
    durationS: 5,
    posterS: 3,
    content: {
      before: "Plan your",
      words: "hooks\nscripts\ncaptions\nb-roll",
      after: "on Sunday",
    },
  },
  Component: PillSwap,
});
