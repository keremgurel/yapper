import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { pillSlotContent } from "./content";
import { pillSlotOptions } from "./options";
import { PillSlot } from "./PillSlot";
import { pillSlotRules } from "./rules";

export const pillSlotHook = defineStyle({
  id: "hooks.pill-slot",
  version: 1,
  name: "Pill slot",
  category: "hooks",
  weight: "produced",
  summary:
    "For a hook like I make videos about or Edit faster with: the sentence holds still while the word in a pill rolls like a slot machine, then lands on the last word.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700, 800])],
  options: pillSlotOptions,
  content: pillSlotContent,
  rules: pillSlotRules,
  gallery: "hooks",
  preview: {
    durationS: 5.6,
    posterS: 1.6,
    content: {
      stem: "I make videos about",
      words:
        "Writing hooks\nCutting retakes\nCheap lighting\nPosting daily\nmaking videos.",
    },
  },
  Component: PillSlot,
});
