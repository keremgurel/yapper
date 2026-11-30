import { numberOption } from "../../format/option-builders";
import { backdropOptions } from "../../shared/backdrop/backdrop-options";

/**
 * The take in a rounded card with a margin around it. These defaults are a
 * starting point, not measured off an approved reference yet.
 */
export const framedOptions = {
  ...backdropOptions("frosted"),
  sideMargin: numberOption({
    label: "Margin at the sides",
    default: 64,
    min: 0,
    max: 200,
    unit: "px",
  }),
  cardTop: numberOption({
    label: "Distance from the top",
    default: 170,
    min: 0,
    max: 600,
    unit: "px",
  }),
  cardHeight: numberOption({
    label: "Card height",
    default: 1400,
    min: 700,
    max: 1920,
    unit: "px",
  }),
  cornerRadius: numberOption({
    label: "Corner radius",
    default: 56,
    min: 0,
    max: 160,
    unit: "px",
  }),
  focusY: numberOption({
    label: "Camera focus",
    help: "Which part of the take stays in the card. 0 is the top, 1 the bottom.",
    default: 0.35,
    min: 0,
    max: 1,
    step: 0.02,
    unit: "ratio",
  }),
} as const;

export type FramedOptionSpecs = typeof framedOptions;
