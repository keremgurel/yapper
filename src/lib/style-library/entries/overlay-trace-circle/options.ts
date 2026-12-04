import {
  colorOption,
  enumOption,
  numberOption,
} from "../../format/option-builders";

export const traceCircleOptions = {
  centerX: numberOption({
    label: "Across",
    help: "The middle of the circle from the left edge of the full frame.",
    default: 540,
    min: 0,
    max: 1080,
    unit: "px",
  }),
  centerY: numberOption({
    label: "Down",
    help: "The middle of the circle from the top of the full frame. The default sits low, where a product held up to the camera usually is.",
    default: 1380,
    min: 0,
    max: 1920,
    unit: "px",
  }),
  width: numberOption({
    label: "Width",
    help: "How wide the circle is. Make it a little bigger than the thing it goes around.",
    default: 440,
    min: 80,
    max: 1000,
    unit: "px",
  }),
  height: numberOption({
    label: "Height",
    help: "How tall the circle is.",
    default: 320,
    min: 80,
    max: 1400,
    unit: "px",
  }),
  shape: enumOption({
    label: "Shape",
    help: "A hand drawn ring, or a box with round corners for a screenshot panel or a slide.",
    default: "round",
    choices: [
      { value: "round", label: "Round" },
      { value: "rounded", label: "Rounded box" },
    ],
  }),
  ink: colorOption({
    label: "Ink colour",
    help: "The line, the pen tip and the label behind your words.",
    default: "#E5432D",
  }),
  labelColor: colorOption({
    label: "Label text colour",
    help: "The words on the label.",
    default: "#FFFAF3",
  }),
  weight: numberOption({
    label: "Line weight",
    help: "How thick the drawn line is.",
    default: 9,
    min: 4,
    max: 18,
    unit: "px",
  }),
} as const;

export type TraceCircleOptionSpecs = typeof traceCircleOptions;
