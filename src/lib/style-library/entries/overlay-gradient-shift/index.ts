import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { gradientShiftContent } from "./content";
import { GradientShift } from "./GradientShift";
import { gradientShiftOptions } from "./options";
import { gradientShiftRules } from "./rules";

export const gradientShift = defineStyle({
  id: "overlays.gradient-shift",
  version: 1,
  name: "Gradient shift",
  category: "overlays",
  weight: "produced",
  summary:
    "For a chapter card or a pause between talking parts: a full-screen background that drifts through moving gradients while up to three title lines take turns, then drops to dark for the last line.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([700])],
  options: gradientShiftOptions,
  content: gradientShiftContent,
  rules: gradientShiftRules,
  gallery: "backgrounds",
  preview: {
    durationS: 8.4,
    posterS: 4.1,
    content: {
      lines: "My first video\nran twelve minutes\nNow I cut it to sixty",
    },
  },
  Component: GradientShift,
});
