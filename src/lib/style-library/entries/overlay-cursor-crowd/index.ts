import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { cursorCrowdContent } from "./content";
import { CursorCrowd } from "./CursorCrowd";
import { cursorCrowdOptions } from "./options";
import { cursorCrowdRules } from "./rules";

export const cursorCrowd = defineStyle({
  id: "overlays.cursor-crowd",
  version: 1,
  name: "Cursor crowd",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "quote",
    when: "say everyone is talking about it",
    listen: ["everyone", "everybody", "team", "crowd"],
  },
  summary:
    "For moments like everyone talking about it or your team jumping on it: five named cursors fly in, one types a short line onto a card, and the rest gather round to look.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 700, 800])],
  options: cursorCrowdOptions,
  content: cursorCrowdContent,
  rules: cursorCrowdRules,
  gallery: "product",
  preview: {
    durationS: 5.2,
    posterS: 4.4,
    content: {
      names: "Maya\nJonah\nPriya\nLeo\nSam",
      cameo: "Okay, this hook is the one",
      spot: "50 72",
    },
  },
  Component: CursorCrowd,
});
