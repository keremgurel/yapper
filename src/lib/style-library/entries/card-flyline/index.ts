import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { CardFlyline } from "./CardFlyline";
import { flylineContent } from "./content";
import { flylineOptions } from "./options";
import { flylineRules } from "./rules";

export const cardFlyline = defineStyle({
  id: "cards.flyline",
  version: 1,
  name: "Flyline",
  category: "cards",
  weight: "produced",
  cue: { moment: "change", when: "go from one number to another" },
  summary:
    "Two dark glass stat cards joined by a glowing line that flies from one to the other and lights it up, for when one number led to another, like views to followers or ad spend to revenue.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 800])],
  options: flylineOptions,
  content: flylineContent,
  rules: flylineRules,
  gallery: "numbers",
  preview: {
    durationS: 4,
    posterS: 1.25,
    content: {
      fromLabel: "Views",
      fromValue: "1.2M",
      toLabel: "Followers",
      toValue: "+8.4K",
    },
  },
  Component: CardFlyline,
});
