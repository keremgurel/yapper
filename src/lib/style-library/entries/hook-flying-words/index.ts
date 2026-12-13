import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { flyingWordsContent } from "./content";
import { FlyingWordsHook } from "./FlyingWordsHook";
import { flyingWordsOptions } from "./options";
import { flyingWordsRules } from "./rules";

export const flyingWordsHook = defineStyle({
  id: "hooks.flying-words",
  version: 1,
  name: "Flying words",
  category: "hooks",
  weight: "produced",
  cue: { moment: "opening", when: "open the video" },
  summary:
    "The take darkens and the hook holds in the middle while a tunnel of keywords flies past the camera.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700, 800])],
  options: flyingWordsOptions,
  content: flyingWordsContent,
  rules: flyingWordsRules,
  gallery: "hooks",
  preview: {
    durationS: 4,
    posterS: 1.6,
    content: {
      title: "Stop editing like it is 2019",
      keywords:
        "Hooks, Cuts, Captions, B-roll, Retakes, Pacing, Zooms, Silence, Sound, Thumbnails, Retention, Loops, Scripts, Timing, Overlays, Splits, Music, Exports, Reels, Shorts, Stories, Covers",
    },
  },
  Component: FlyingWordsHook,
});
