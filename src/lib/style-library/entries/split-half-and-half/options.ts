import {
  booleanOption,
  enumOption,
  numberOption,
} from "../../format/option-builders";
import { backdropOptions } from "../../shared/backdrop/backdrop-options";

/**
 * The camera fills one side of the seam, cropped to fit, and the other side is
 * one open area. The camera is below unless `cameraSide` says otherwise. These defaults are a starting point, not measured off an approved
 * reference yet.
 */
export const halfOptions = {
  ...backdropOptions("glow"),
  cameraSide: enumOption({
    label: "Camera side",
    help: "Below is the usual split. Above puts the speaker on top and the clip under them.",
    default: "bottom",
    choices: [
      { value: "bottom", label: "Below the seam" },
      { value: "top", label: "Above the seam" },
    ],
  }),
  splitAt: numberOption({
    label: "Where the seam is",
    help: "960 is the middle of the frame. With the camera below, lower numbers give it more room.",
    default: 960,
    min: 600,
    max: 1400,
    unit: "px",
  }),
  cameraZoom: numberOption({
    label: "Camera zoom",
    help: "1 fits the take to the width. Higher crops closer to the face.",
    default: 1,
    min: 1,
    max: 2,
    step: 0.02,
    unit: "ratio",
  }),
  cameraFocusY: numberOption({
    label: "Camera focus",
    help: "Which part of the take stays in the camera area. 0 is the top, 1 the bottom. Lower it if the chin is cut off.",
    default: 0.3,
    min: 0,
    max: 1,
    step: 0.02,
    unit: "ratio",
  }),
  visualInset: numberOption({
    label: "Margin around the top visual",
    help: "0 lets a picture or clip fill the whole top area.",
    default: 0,
    min: 0,
    max: 160,
    unit: "px",
  }),
  seamLine: booleanOption({
    label: "Line on the seam",
    help: "A thin white line at 16% between the two halves.",
    default: false,
  }),
} as const;

export type HalfOptionSpecs = typeof halfOptions;
