import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { cursorTourContent } from "./content";
import { CursorTour } from "./CursorTour";
import { cursorTourOptions } from "./options";
import { cursorTourRules } from "./rules";

export const cursorTour = defineStyle({
  id: "overlays.cursor-tour",
  version: 1,
  name: "Cursor tour",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "product",
    when: "walk through an app or a page",
    listen: ["app", "website", "page", "click", "dashboard", "tool", "site"],
  },
  summary:
    "For walking through your app or a screenshot of a page: the whole page first, then a pointer clicks through up to four spots with a label at each, and it pulls back to the whole page.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700, 800])],
  options: cursorTourOptions,
  content: cursorTourContent,
  rules: cursorTourRules,
  gallery: "product",
  preview: {
    durationS: 8,
    posterS: 5.0,
    content: {
      callouts:
        "Pick your range\nTap a day to see why\nTurn on auto captions\nPublish when it's ready",
    },
  },
  Component: CursorTour,
});
