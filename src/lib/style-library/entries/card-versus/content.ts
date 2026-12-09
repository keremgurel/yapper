import { enumOption, textOption } from "../../format/option-builders";

export const versusContent = {
  leftTitle: textOption({
    label: "Left title",
    help: "The first option, in a few words, like Index funds.",
    default: "",
    maxLength: 20,
  }),
  leftDetail: textOption({
    label: "Left detail",
    help: "One short line under it, like Set it and forget it.",
    default: "",
    maxLength: 40,
  }),
  rightTitle: textOption({
    label: "Right title",
    help: "The second option, like Stock picking.",
    default: "",
    maxLength: 20,
  }),
  rightDetail: textOption({
    label: "Right detail",
    help: "One short line under it, like Hours of research a week.",
    default: "",
    maxLength: 40,
  }),
  winner: enumOption({
    label: "Winner",
    help: "The side that lights up with a check while the other dims. No winner leaves both as they are.",
    default: "left",
    choices: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
      { value: "none", label: "No winner" },
    ],
  }),
} as const;

export type VersusContentSpecs = typeof versusContent;
