import { defineStyle } from "../../format/style-definition";
import { SAMPLE_WORDS } from "../../samples/sample-take";
import { interFont } from "../../shared/ink";
import { captionContent } from "../captions-plain-white/content";
import { BlurSlideCaptions } from "./BlurSlideCaptions";
import { blurSlideOptions } from "./options";
import { blurSlideRules } from "./rules";

export const blurSlideCaptions = defineStyle({
  id: "captions.blur-slide",
  version: 1,
  name: "Blur slide",
  category: "captions",
  weight: "produced",
  summary:
    "Each word rises out of soft focus the moment it is said, two or three words at a time.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([600, 700, 800])],
  options: blurSlideOptions,
  content: captionContent,
  rules: blurSlideRules,
  gallery: "captions",
  preview: {
    durationS: 6,
    posterS: 0.66,
    content: { words: SAMPLE_WORDS },
  },
  Component: BlurSlideCaptions,
});
