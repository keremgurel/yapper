import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { OutlineFill } from "./OutlineFill";
import { outlineFillHookContent } from "./content";
import { outlineFillHookOptions } from "./options";
import { outlineFillHookRules } from "./rules";

export const outlineFillHook = defineStyle({
  id: "hooks.outline-fill",
  version: 1,
  name: "Outline fill",
  category: "hooks",
  weight: "produced",
  cue: { moment: "opening", when: "open on one key word" },
  summary:
    "For a hook built on one key word: the word draws on as a thin outline above your face, then colour floods up into its letters like a glass filling, with the rest of the line in white below.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700, 900])],
  options: outlineFillHookOptions,
  content: outlineFillHookContent,
  rules: outlineFillHookRules,
  gallery: "hooks",
  preview: {
    durationS: 4.2,
    posterS: 2.6,
    content: { word: "Discipline", rest: "beats motivation" },
  },
  Component: OutlineFill,
});
