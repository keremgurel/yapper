import {
  colorOption,
  enumOption,
  numberOption,
} from "../../format/option-builders";

export const beatWordsOptions = {
  beatS: numberOption({
    label: "Beat length",
    help: "Seconds per word. 0.6 is about 100 beats a minute; set it to the music. Under 0.4 the words flash by unread.",
    default: 0.6,
    min: 0.4,
    max: 1.2,
    step: 0.05,
    unit: "seconds",
  }),
  palette: enumOption({
    label: "Colours",
    help: "The set of pill and background pairs it steps through, one pair per word.",
    default: "bright",
    choices: [
      { value: "bright", label: "Bright" },
      { value: "pastel", label: "Pastel" },
      { value: "neon", label: "Neon" },
    ],
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The lead line and the words waiting in the column. Every background is dark, so a light colour reads best.",
    default: "#FFFFFF",
  }),
} as const;

export type BeatWordsOptionSpecs = typeof beatWordsOptions;
