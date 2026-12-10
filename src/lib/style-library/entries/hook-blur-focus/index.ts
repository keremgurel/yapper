import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { BlurFocus } from "./BlurFocus";
import { blurFocusHookContent } from "./content";
import { blurFocusHookOptions } from "./options";
import { blurFocusHookRules } from "./rules";

export const blurFocusHook = defineStyle({
  id: "hooks.blur-focus",
  version: 1,
  name: "Blur focus",
  category: "hooks",
  weight: "produced",
  cue: { moment: "opening", when: "open the video" },
  summary:
    "For a calm, cinematic opening line: the first word fills the screen out of focus and pulls back sharp, then each word after it racks into focus in place above your face.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([800])],
  options: blurFocusHookOptions,
  content: blurFocusHookContent,
  rules: blurFocusHookRules,
  gallery: "hooks",
  preview: {
    durationS: 4,
    posterS: 2.6,
    content: { hook: "Most people quit too early" },
  },
  Component: BlurFocus,
});
