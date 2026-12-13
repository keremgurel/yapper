import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { hubMapContent } from "./content";
import { HubMap } from "./HubMap";
import { hubMapOptions } from "./options";
import { hubMapRules } from "./rules";

export const hubMap = defineStyle({
  id: "cards.hub-map",
  version: 1,
  name: "Hub map",
  category: "cards",
  weight: "produced",
  cue: {
    moment: "list",
    when: "list what connects to one thing",
    listen: ["stack", "connects", "everything", "tools", "sources"],
  },
  summary:
    "For everything connecting to one thing, like your tool stack or where your audience comes from: a page flips into a hub and up to five apps pipe into it.",
  output: "video",
  layer: "overlay",
  gallery: "cards",
  fonts: [interFont([600, 800])],
  options: hubMapOptions,
  content: hubMapContent,
  rules: hubMapRules,
  preview: {
    durationS: 5,
    posterS: 3.4,
    content: {
      hub: "My content stack",
      nodes: "Notion\nCapCut\nYapper\nCanva\nGoogle Drive",
      oldPage: "Tools I used to juggle",
    },
  },
  Component: HubMap,
});
