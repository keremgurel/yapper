import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { Wordmark } from "./Wordmark";
import { wordmarkHookContent } from "./content";
import { wordmarkHookOptions } from "./options";
import { wordmarkHookRules } from "./rules";

export const wordmarkHook = defineStyle({
  id: "hooks.wordmark",
  version: 1,
  name: "Wordmark",
  category: "hooks",
  weight: "produced",
  cue: {
    moment: "opening",
    when: "introduce the show",
    listen: ["welcome", "episode", "show", "series", "podcast"],
  },
  summary:
    "For a show or series intro: the name builds as a lockup, a heavy first word landing with a small spring and a light second word typing on in your accent colour, with a tagline under it.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([300, 500, 800])],
  options: wordmarkHookOptions,
  content: wordmarkHookContent,
  rules: wordmarkHookRules,
  gallery: "hooks",
  preview: {
    durationS: 4,
    posterS: 2.8,
    options: { plate: true },
    content: {
      first: "Founder",
      second: "fridays",
      tagline: "One lesson from the week, every Friday",
    },
  },
  Component: Wordmark,
});
