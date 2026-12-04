import { defineStyle } from "../../format/style-definition";
import { SAMPLE_WORDS } from "../../samples/sample-take";
import { interFont } from "../../shared/ink";
import { captionContent } from "../captions-plain-white/content";
import { KaraokeCaptions } from "./KaraokeCaptions";
import { karaokeOptions } from "./options";
import { karaokeRules } from "./rules";

export const karaokeCaptions = defineStyle({
  id: "captions.karaoke",
  version: 1,
  name: "Karaoke",
  category: "captions",
  weight: "produced",
  summary:
    "Captions where each word fills with colour from left to right exactly as you say it, for talking clips where the viewer should read along with your voice.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 700, 800])],
  options: karaokeOptions,
  content: captionContent,
  rules: karaokeRules,
  gallery: "captions",
  preview: {
    durationS: 6,
    posterS: 1.3,
    content: { words: SAMPLE_WORDS },
  },
  Component: KaraokeCaptions,
});
