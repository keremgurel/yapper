import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { retypeContent } from "./content";
import { RetypeHook } from "./RetypeHook";
import { retypeOptions } from "./options";
import { retypeRules } from "./rules";

export const retypeHook = defineStyle({
  id: "hooks.retype",
  version: 1,
  name: "Retype",
  category: "hooks",
  weight: "produced",
  cue: { moment: "opening", when: "open with a line that corrects itself" },
  summary:
    "For a hook that corrects itself: the line types out with a plain word, hesitates, deletes it and types the real word faster above your face.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700])],
  options: retypeOptions,
  content: retypeContent,
  rules: retypeRules,
  gallery: "hooks",
  preview: {
    durationS: 5,
    posterS: 3.5,
    content: {
      stem: "Editing is",
      wrong: "hard",
      right: "a 10 minute job",
    },
  },
  Component: RetypeHook,
});
