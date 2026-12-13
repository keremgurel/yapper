import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { markerUnderlineContent } from "./content";
import { MarkerUnderlineTitle } from "./MarkerUnderlineTitle";
import { markerUnderlineOptions } from "./options";
import { markerUnderlineRules } from "./rules";

export const markerUnderlineHook = defineStyle({
  id: "hooks.marker-underline",
  version: 1,
  name: "Marker underline",
  category: "hooks",
  weight: "produced",
  cue: {
    moment: "claim",
    when: "make my main point",
    listen: ["point", "truth", "lesson", "rule", "mistake"],
  },
  summary:
    "For your main point on screen: a big title settles above your face, then a marker stroke draws fast under the one word that matters.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700]), interFont([700], true)],
  options: markerUnderlineOptions,
  content: markerUnderlineContent,
  rules: markerUnderlineRules,
  gallery: "emphasis",
  preview: {
    durationS: 3,
    posterS: 2,
    content: {
      title: "This one habit doubled my views",
      mark: "doubled",
    },
  },
  Component: MarkerUnderlineTitle,
});
