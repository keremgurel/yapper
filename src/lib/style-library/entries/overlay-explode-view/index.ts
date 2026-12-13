import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { explodeViewContent } from "./content";
import { ExplodeView } from "./ExplodeView";
import { explodeViewOptions } from "./options";
import { explodeViewRules } from "./rules";

export const explodeView = defineStyle({
  id: "overlays.explode-view",
  version: 1,
  name: "Exploded view",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "product",
    when: "show how an app is put together",
    listen: ["layers", "architecture", "hood", "works"],
  },
  summary:
    "A full-screen cutaway where a phone app comes apart into labelled layers and snaps back together, for showing what is inside your setup or system.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500, 700, 800])],
  options: explodeViewOptions,
  content: explodeViewContent,
  rules: explodeViewRules,
  gallery: "scenes",
  preview: {
    durationS: 6,
    posterS: 3.2,
    content: {
      layers:
        "Hook | the first line, written first\nScript | one page, read out loud\nEdit | cut on every breath\nIdeas | a note for each one",
      title: "My whole setup",
    },
  },
  Component: ExplodeView,
});
