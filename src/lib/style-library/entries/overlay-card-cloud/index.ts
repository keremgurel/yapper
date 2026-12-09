import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { CardCloud } from "./CardCloud";
import { cardCloudContent } from "./content";
import { cardCloudOptions } from "./options";
import { cardCloudRules } from "./rules";

export const cardCloud = defineStyle({
  id: "overlays.card-cloud",
  version: 1,
  name: "Card cloud",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "list",
    when: "talk about everything I have made",
    listen: ["everything", "projects", "portfolio"],
  },
  summary:
    "For a moment like everything you can build or all my projects this year: a full-screen cloud of small app cards drifts over a glowing horizon and past the camera, then gathers into a tidy cluster with your title under it.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([800])],
  options: cardCloudOptions,
  content: cardCloudContent,
  rules: cardCloudRules,
  gallery: "scenes",
  preview: {
    durationS: 6,
    posterS: 5.2,
    content: {
      title: "Everything I shipped this year",
    },
  },
  Component: CardCloud,
});
