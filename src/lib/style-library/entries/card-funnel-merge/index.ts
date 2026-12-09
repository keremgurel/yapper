import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { funnelMergeContent } from "./content";
import { FunnelMerge } from "./FunnelMerge";
import { funnelMergeOptions } from "./options";
import { funnelMergeRules } from "./rules";

export const funnelMerge = defineStyle({
  id: "cards.funnel-merge",
  version: 1,
  name: "Funnel merge",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "list",
    when: "name the things that added up to one result",
    listen: ["together", "combined", "added", "total"],
  },
  summary:
    "For two to four things that added up to one result, like three apps adding up to 1M views: each source slides down a curve and merges into one big number.",
  output: "video",
  layer: "overlay",
  gallery: "numbers",
  fonts: [interFont([600, 700, 800])],
  options: funnelMergeOptions,
  content: funnelMergeContent,
  rules: funnelMergeRules,
  preview: {
    durationS: 6.4,
    posterS: 2.1,
    content: {
      sources: "TikTok\nReels\nShorts\nLinkedIn",
      result: "1M views",
      label: "from one 30 second clip",
    },
  },
  Component: FunnelMerge,
});
