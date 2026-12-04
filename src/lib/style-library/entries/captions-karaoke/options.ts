import {
  booleanOption,
  colorOption,
  numberOption,
} from "../../format/option-builders";
import { captionOptions } from "../captions-plain-white/options";

/**
 * The plain white captions' grouping, type and placement, plus the three
 * colours of the karaoke recipe: the word before it is said, the word while
 * it is said, and the word once it has been said.
 */
const { maxWords, weight, shadow, y, sideMargin } = captionOptions;

export const karaokeOptions = {
  maxWords,
  fontSize: numberOption({
    label: "Size",
    default: 60,
    min: 36,
    max: 84,
    unit: "px",
  }),
  weight,
  shadow,
  y,
  sideMargin,
  unlitColor: colorOption({
    label: "Unlit colour",
    help: "A word before it is said. Drawn see-through so the lit word stands out against it.",
    default: "#FFFFFF",
  }),
  litColor: colorOption({
    label: "Lit colour",
    help: "The fill that sweeps across a word while it is said, and the reading line under it.",
    default: "#FFD43B",
  }),
  spokenColor: colorOption({
    label: "Spoken colour",
    help: "What a word settles to once it has been said. The lit colour only belongs to the word being said now.",
    default: "#FFFFFF",
  }),
  readingLine: booleanOption({
    label: "Reading line",
    help: "A rounded bar under the word being said that grows with the fill and tucks away once the word is done.",
    default: true,
  }),
} as const;

export type KaraokeOptionSpecs = typeof karaokeOptions;
