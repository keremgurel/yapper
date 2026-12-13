import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { scanBracketContent } from "./content";
import { scanBracketOptions } from "./options";
import { scanBracketRules } from "./rules";
import { ScanBracket } from "./ScanBracket";

export const scanBracket = defineStyle({
  id: "overlays.scan-bracket",
  version: 1,
  name: "Scan bracket",
  category: "overlays",
  weight: "produced",
  cue: {
    moment: "claim",
    when: "say the point of the clip",
    listen: ["point", "key", "secret", "trick"],
  },
  summary:
    "For the short phrase or number that is the point of the clip, like 3x more reach: four corner brackets fly in and snap shut around it, a scan line passes once and brings it into focus, then a small tag pops at the corner.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700, 800])],
  options: scanBracketOptions,
  content: scanBracketContent,
  rules: scanBracketRules,
  gallery: "emphasis",
  preview: {
    durationS: 4,
    posterS: 2,
    content: {
      focus: "3x more reach",
      tag: "Key point",
    },
  },
  Component: ScanBracket,
});
