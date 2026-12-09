import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { gapDialContent } from "./content";
import { GapDial } from "./GapDial";
import { gapDialOptions } from "./options";
import { gapDialRules } from "./rules";

export const gapDial = defineStyle({
  id: "overlays.gap-dial",
  version: 1,
  name: "Dial it up",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "change",
    when: "say I turned something up",
    listen: ["increased", "doubled", "tripled", "bumped", "raised"],
  },
  summary:
    "For a moment you turned something up, like posting from 3 to 7 a week: a big number ticks up while a row of blocks with your words is pushed apart by it, then it all springs into place on the new value.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([300, 500, 600, 700])],
  options: gapDialOptions,
  content: gapDialContent,
  rules: gapDialRules,
  gallery: "product",
  preview: {
    durationS: 5,
    posterS: 1.8,
    content: {
      label: "Videos a month",
      from: 4,
      to: 30,
      unit: "",
      blocks: "Script\nFilm\nEdit\nPost",
    },
  },
  Component: GapDial,
});
