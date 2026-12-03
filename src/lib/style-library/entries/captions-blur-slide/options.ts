import { numberOption } from "../../format/option-builders";
import { captionOptions } from "../captions-plain-white/options";

/**
 * The plain white captions' type and placement, plus the three numbers of the
 * blur-slide recipe. Rise and blur are fractions of the type size so the
 * motion keeps its proportions at any size.
 */
export const blurSlideOptions = {
  ...captionOptions,
  fontSize: numberOption({
    label: "Size",
    default: 58,
    min: 36,
    max: 84,
    unit: "px",
  }),
  rise: numberOption({
    label: "Rise",
    help: "How far below its place a word starts, as a share of the type size. Under 0.15 the rise is lost; past 0.6 the word reads as sliding in.",
    default: 0.38,
    min: 0.1,
    max: 0.6,
    step: 0.02,
    unit: "ratio",
  }),
  blur: numberOption({
    label: "Blur",
    help: "How soft a word starts, as a share of the type size. Past 0.12 the middle frames smear into a blot.",
    default: 0.1,
    min: 0,
    max: 0.12,
    step: 0.01,
    unit: "ratio",
  }),
  wordFrames: numberOption({
    label: "Word entrance",
    help: "How long each word takes to settle. Under 10 frames it snaps; past 30 every word drifts.",
    default: 20,
    min: 10,
    max: 30,
    step: 1,
    unit: "frames",
  }),
} as const;

export type BlurSlideOptionSpecs = typeof blurSlideOptions;
