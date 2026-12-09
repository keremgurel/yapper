import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { orbitCarouselContent } from "./content";
import { OrbitCarousel } from "./OrbitCarousel";
import { orbitCarouselOptions } from "./options";
import { orbitCarouselRules } from "./rules";

export const orbitCarousel = defineStyle({
  id: "cards.orbit-carousel",
  version: 1,
  name: "Orbit carousel",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "list",
    when: "go through several things one by one",
    listen: ["tools", "apps", "options", "brands"],
  },
  summary:
    "A ring of three to eight cards on the chest turns once, stopping on each one as it lights up and its name rolls in underneath, for walking through your tools or the products you tried.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 700, 800])],
  options: orbitCarouselOptions,
  content: orbitCarouselContent,
  rules: orbitCarouselRules,
  gallery: "cards",
  preview: {
    durationS: 6.4,
    posterS: 2.0,
    content: {
      cards: [
        "Script doc | one page, read out loud first",
        "Teleprompter | eyes stay on the lens",
        "Lav mic | clips on, kills the room echo",
        "Ring light | soft light straight from the front",
        "Phone tripod | eye level, every single take",
        "Auto captions | two words at a time",
        "B-roll folder | clips sorted by topic",
        "Cover board | every thumbnail side by side",
      ].join("\n"),
    },
  },
  Component: OrbitCarousel,
});
