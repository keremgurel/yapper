import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { tagPillContent } from "./content";
import { tagPillOptions } from "./options";
import { tagPillRules } from "./rules";
import { TagPill } from "./TagPill";

export const tagPill = defineStyle({
  id: "overlays.tag-pill",
  version: 1,
  name: "Tag to pill",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "topic",
    when: "name what the video is about",
    listen: ["about", "topic", "called"],
  },
  summary:
    "For naming what the video is about, like #deepwork: the tag types out as plain text and turns into a solid chip with a bounce, then up to two more topic chips deal in beside it.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700])],
  options: tagPillOptions,
  content: tagPillContent,
  rules: tagPillRules,
  gallery: "emphasis",
  preview: {
    durationS: 4.2,
    posterS: 2.8,
    content: {
      tags: ["#deepwork", "Phone off", "90 minute blocks"].join("\n"),
    },
  },
  Component: TagPill,
});
