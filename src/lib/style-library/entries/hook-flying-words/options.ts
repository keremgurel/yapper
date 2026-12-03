import { colorOption, numberOption } from "../../format/option-builders";

export const flyingWordsOptions = {
  scrim: numberOption({
    label: "Darken the take",
    help: "The words glow on a dark frame. Below about 0.5 they turn into dirty specks on a bright take.",
    default: 0.72,
    min: 0.3,
    max: 0.95,
    step: 0.05,
    unit: "ratio",
  }),
  accent: colorOption({
    label: "Accent",
    help: "The glow at the end of the tunnel and every fifth word.",
    default: "#86A8FF",
  }),
  passS: numberOption({
    label: "Time for one pass",
    help: "Seconds for a word to travel from the far end past the camera.",
    default: 3,
    min: 2,
    max: 6,
    step: 0.5,
    unit: "seconds",
  }),
  titleSize: numberOption({
    label: "Hook size",
    default: 96,
    min: 56,
    max: 140,
    unit: "px",
  }),
  titleY: numberOption({
    label: "Hook height",
    help: "The middle of the hook. The tunnel is centred on it.",
    default: 860,
    min: 400,
    max: 1400,
    unit: "px",
  }),
} as const;

export type FlyingWordsOptionSpecs = typeof flyingWordsOptions;
