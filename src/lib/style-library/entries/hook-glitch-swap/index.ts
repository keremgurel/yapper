import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { GlitchSwap } from "./GlitchSwap";
import { glitchSwapHookContent } from "./content";
import { glitchSwapHookOptions } from "./options";
import { glitchSwapHookRules } from "./rules";

export const glitchSwapHook = defineStyle({
  id: "hooks.glitch-swap",
  version: 1,
  name: "Glitch swap",
  category: "hooks",
  weight: "produced",
  cue: { moment: "opening", when: "open with a twist ending" },
  summary:
    "For a hook with a twist ending, like This changed my sleep, focus, income: the last word glitches through a few options with colour split and torn bands, then snaps clean onto the real one.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700, 900])],
  options: glitchSwapHookOptions,
  content: glitchSwapHookContent,
  rules: glitchSwapHookRules,
  gallery: "hooks",
  preview: {
    durationS: 3.6,
    posterS: 2.6,
    content: { lead: "This changed my", words: "sleep, focus, income" },
  },
  Component: GlitchSwap,
});
