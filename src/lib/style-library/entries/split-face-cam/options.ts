import { enumOption, numberOption } from "../../format/option-builders";
import { backdropOptions } from "../../shared/backdrop/backdrop-options";

/**
 * A clip or screen recording fills the frame and the speaker sits over it in
 * a small card or a circle. These defaults are a starting point, not measured
 * off an approved reference yet.
 */
export const faceCamOptions = {
  ...backdropOptions("dots"),
  corner: enumOption({
    label: "Corner",
    help: "Which corner of the frame the speaker sits in.",
    default: "bottomRight",
    choices: [
      { value: "bottomRight", label: "Bottom right" },
      { value: "bottomLeft", label: "Bottom left" },
      { value: "topRight", label: "Top right" },
      { value: "topLeft", label: "Top left" },
    ],
  }),
  shape: enumOption({
    label: "Shape",
    default: "card",
    choices: [
      { value: "card", label: "Rounded card" },
      { value: "circle", label: "Circle" },
    ],
  }),
  speakerWidth: numberOption({
    label: "Speaker width",
    default: 380,
    min: 240,
    max: 400,
    unit: "px",
  }),
  sideMargin: numberOption({
    label: "Distance from the side",
    default: 48,
    min: 0,
    max: 160,
    unit: "px",
  }),
  edgeClear: numberOption({
    label: "Distance from the top or bottom",
    help: "Keeps the speaker clear of the app's own buttons and caption on a phone screen.",
    default: 260,
    min: 40,
    max: 520,
    unit: "px",
  }),
  cornerRadius: numberOption({
    label: "Corner radius",
    default: 44,
    min: 0,
    max: 120,
    unit: "px",
    showWhen: { option: "shape", in: ["card"] },
  }),
  focusY: numberOption({
    label: "Camera focus",
    help: "Which part of the take stays in the speaker's box. 0 is the top, 1 the bottom.",
    default: 0.3,
    min: 0,
    max: 1,
    step: 0.02,
    unit: "ratio",
  }),
} as const;

export type FaceCamOptionSpecs = typeof faceCamOptions;
