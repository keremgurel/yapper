import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { sheenSweepContent } from "./content";
import { sheenSweepOptions } from "./options";
import { sheenSweepRules } from "./rules";
import { SheenSweep } from "./SheenSweep";

export const sheenSweep = defineStyle({
  id: "overlays.sheen-sweep",
  version: 1,
  name: "Sheen sweep",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "claim",
    when: "make the claim I want remembered",
    listen: ["free", "guaranteed", "included"],
  },
  summary:
    "For the one claim you want remembered, like Free on every Pro plan: it lands on a smoked glass plate with one word in an accent chip, then a light sweeps across the glass twice and lights the words as it passes.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700, 800])],
  options: sheenSweepOptions,
  content: sheenSweepContent,
  rules: sheenSweepRules,
  gallery: "emphasis",
  preview: {
    durationS: 4.2,
    posterS: 1.35,
    content: {
      line: "Free on every Pro plan",
      chip: "Pro",
    },
  },
  Component: SheenSweep,
});
