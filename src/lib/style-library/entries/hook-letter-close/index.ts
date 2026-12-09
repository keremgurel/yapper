import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { LetterClose } from "./LetterClose";
import { letterCloseHookContent } from "./content";
import { letterCloseHookOptions } from "./options";
import { letterCloseHookRules } from "./rules";

export const letterCloseHook = defineStyle({
  id: "hooks.letter-close",
  version: 1,
  name: "Letter close",
  category: "hooks",
  weight: "produced",
  cue: {
    moment: "topic",
    when: "introduce something by name",
    listen: ["introducing", "meet", "called", "named"],
  },
  summary:
    "For introducing something by name: one heavy word arrives with its letters spread wide and soft, the gaps spring shut as it sharpens, and a short line fades up under it.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 900])],
  options: letterCloseHookOptions,
  content: letterCloseHookContent,
  rules: letterCloseHookRules,
  gallery: "hooks",
  preview: {
    durationS: 4,
    posterS: 2.4,
    content: { word: "Introducing", subline: "The five minute budget" },
  },
  Component: LetterClose,
});
