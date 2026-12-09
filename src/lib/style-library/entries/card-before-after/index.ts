import { defineStyle } from "../../format/style-definition";
import {
  STAND_IN_THUMBNAIL_PLAIN,
  STAND_IN_THUMBNAIL_POLISHED,
} from "../../samples/stand-in-thumbnails";
import { interFont } from "../../shared/ink";
import { BeforeAfter } from "./BeforeAfter";
import { beforeAfterContent } from "./content";
import { beforeAfterOptions } from "./options";
import { beforeAfterRules } from "./rules";

export const beforeAfter = defineStyle({
  id: "cards.before-after",
  version: 1,
  name: "Before and after",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "change",
    when: "show how something looked before and after",
    listen: ["before", "after", "used", "now"],
  },
  summary:
    "Two versions of the same picture or clip in one framed card, with a divider flung across and scrubbed back to reveal the after, for a thumbnail, a room or an edit before and after.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600])],
  options: beforeAfterOptions,
  content: beforeAfterContent,
  rules: beforeAfterRules,
  gallery: "cards",
  preview: {
    durationS: 5,
    posterS: 1.4,
    content: {
      before: STAND_IN_THUMBNAIL_PLAIN,
      after: STAND_IN_THUMBNAIL_POLISHED,
      beforeLabel: "Before",
      afterLabel: "After",
    },
  },
  Component: BeforeAfter,
});
