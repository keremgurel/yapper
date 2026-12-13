import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { toggleHeroContent } from "./content";
import { toggleHeroOptions } from "./options";
import { toggleHeroRules } from "./rules";
import { ToggleHero } from "./ToggleHero";

export const toggleHero = defineStyle({
  id: "overlays.toggle-hero",
  version: 1,
  name: "Toggle",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "choice",
    when: "switch between two or three options",
    listen: ["monthly", "yearly", "annual", "switched", "toggle"],
  },
  summary:
    "For a switch between two or three options, like before and now, monthly or yearly, or off and on: a big toggle floats up, a pointer clicks it and the thumb slides to the option you land on.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700])],
  options: toggleHeroOptions,
  content: toggleHeroContent,
  rules: toggleHeroRules,
  gallery: "product",
  preview: {
    durationS: 5,
    posterS: 3.6,
    content: {
      segments: "Draft\nFilm\nPost",
      endsOn: 3,
    },
  },
  Component: ToggleHero,
});
