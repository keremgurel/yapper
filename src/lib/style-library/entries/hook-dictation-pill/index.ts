import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { dictationPillContent } from "./content";
import { DictationPill } from "./DictationPill";
import { dictationPillOptions } from "./options";
import { dictationPillRules } from "./rules";

export const dictationPillHook = defineStyle({
  id: "hooks.dictation-pill",
  version: 1,
  name: "Dictation pill",
  category: "hooks",
  weight: "produced",
  cue: { moment: "opening", when: "open the video quietly" },
  summary:
    "For a quiet opening line: a frosted voice box lands above the face and the hook types into it while its warm glow fades.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([500])],
  options: dictationPillOptions,
  content: dictationPillContent,
  rules: dictationPillRules,
  gallery: "hooks",
  preview: {
    durationS: 4.5,
    posterS: 1.5,
    content: {
      line: "Nobody tells you this about posting every day",
    },
  },
  Component: DictationPill,
});
