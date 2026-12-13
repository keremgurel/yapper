import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { spaceTourContent } from "./content";
import { spaceTourOptions } from "./options";
import { spaceTourRules } from "./rules";
import { SpaceTour } from "./SpaceTour";

export const spaceTour = defineStyle({
  id: "overlays.space-tour",
  version: 1,
  name: "Space tour",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "list",
    when: "go through three to five parts",
    listen: ["parts", "steps", "pillars", "stages"],
  },
  summary:
    "For three to five steps or parts: cards float in space, the camera flies to each one in turn, then pulls back until all of them are in frame and lit.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 800])],
  options: spaceTourOptions,
  content: spaceTourContent,
  rules: spaceTourRules,
  gallery: "scenes",
  preview: {
    durationS: 7.5,
    posterS: 7.2,
    content: {
      cards:
        "Write it out loud | one page, read aloud twice\nRecord in one sitting | three takes, best one wins\nCut the dead air | then add captions last",
      title: "My whole edit in three steps",
    },
  },
  Component: SpaceTour,
});
