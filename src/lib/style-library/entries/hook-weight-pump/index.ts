import { defineStyle } from "../../format/style-definition";
import { interFont } from "../../shared/ink";
import { WeightPump } from "./WeightPump";
import { weightPumpHookContent } from "./content";
import { weightPumpHookOptions } from "./options";
import { weightPumpHookRules } from "./rules";

export const weightPumpHook = defineStyle({
  id: "hooks.weight-pump",
  version: 1,
  name: "Weight pump",
  category: "hooks",
  weight: "produced",
  cue: { moment: "claim", when: "say a line with emphasis" },
  summary:
    "For a line you say with emphasis: the hook sets above your face and its key word pumps from thin to black on three beats, swelling a little each time, then holds heavy.",
  output: "video",
  layer: "overlay",
  fonts: [interFont([200, 300, 400, 500, 600, 700, 800, 900])],
  options: weightPumpHookOptions,
  content: weightPumpHookContent,
  rules: weightPumpHookRules,
  gallery: "hooks",
  preview: {
    durationS: 3.6,
    posterS: 2.4,
    content: { hook: "This one habit changed everything", word: "habit" },
  },
  Component: WeightPump,
});
