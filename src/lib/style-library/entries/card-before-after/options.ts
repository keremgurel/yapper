import { colorOption, numberOption } from "../../format/option-builders";

export const beforeAfterOptions = {
  handleColor: colorOption({
    label: "Handle colour",
    help: "The divider line and its round knob. The arrows on the knob turn dark on light colours.",
    default: "#FFFFFF",
  }),
  frameColor: colorOption({
    label: "Frame colour",
    help: "The rounded frame around both pictures.",
    default: "#F4F3EF",
  }),
  height: numberOption({
    label: "Card height",
    help: "How tall the card is over the full frame. It starts near the top, so past about 400 px it reaches the face.",
    default: 400,
    min: 280,
    max: 900,
    unit: "px",
  }),
} as const;

export type BeforeAfterOptionSpecs = typeof beforeAfterOptions;
