import { defineStyle } from "../../format/style-definition";
import { SAMPLE_SCREENSHOT } from "../../samples/sample-take";
import { interFont } from "../../shared/ink";
import { lineCarryContent } from "./content";
import { LineCarry } from "./LineCarry";
import { lineCarryOptions } from "./options";
import { lineCarryRules } from "./rules";

export const lineCarry = defineStyle({
  id: "overlays.line-carry",
  version: 1,
  name: "Line carry",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "cut",
    when: "finish one step and start the next",
    listen: ["done", "finished", "step"],
  },
  summary:
    "For a step that is done: a progress bar fills, its line runs on and draws a frame, and your picture or clip appears inside with a title.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 800])],
  options: lineCarryOptions,
  content: lineCarryContent,
  rules: lineCarryRules,
  gallery: "transitions",
  preview: {
    durationS: 6.4,
    posterS: 5.6,
    content: {
      label: "Editing",
      media: SAMPLE_SCREENSHOT,
      title: "Posted",
    },
  },
  Component: LineCarry,
});
