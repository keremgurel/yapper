import { numberOption } from "../../format/option-builders";
import { backdropOptions } from "../../shared/backdrop/backdrop-options";

/**
 * Two clips next to each other over the camera, for a before and after or two
 * screenshots at once. These defaults are a starting point, not measured off
 * an approved reference yet.
 */
export const twoUpOptions = {
  ...backdropOptions("glow"),
  splitAt: numberOption({
    label: "Where the camera starts",
    help: "960 is the middle of the frame. Lower numbers give the camera more room.",
    default: 860,
    min: 500,
    max: 1300,
    unit: "px",
  }),
  gap: numberOption({
    label: "Gap between the two",
    default: 16,
    min: 0,
    max: 80,
    unit: "px",
  }),
  inset: numberOption({
    label: "Margin around the two",
    default: 32,
    min: 0,
    max: 120,
    unit: "px",
  }),
  cornerRadius: numberOption({
    label: "Corner radius",
    default: 28,
    min: 0,
    max: 80,
    unit: "px",
  }),
  cameraFocusY: numberOption({
    label: "Camera focus",
    help: "Which part of the take stays in the camera area. 0 is the top, 1 the bottom.",
    default: 0.3,
    min: 0,
    max: 1,
    step: 0.02,
    unit: "ratio",
  }),
} as const;

export type TwoUpOptionSpecs = typeof twoUpOptions;
