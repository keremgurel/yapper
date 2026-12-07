import { colorOption, numberOption } from "../../format/option-builders";

export const ringWordsOptions = {
  wordColor: colorOption({
    label: "Word colour",
    help: "The three words once they fill in, their outline, and the line of light under the last one.",
    default: "#FFFFFF",
  }),
  ringColor: colorOption({
    label: "Ring colour",
    help: "The spinning ring, the comet, the three linked rings, the glow behind the words and the warm shine across the last word.",
    default: "#FF8A3D",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the words and rings on the full frame. The default keeps the rings above the face.",
    default: 280,
    min: 220,
    max: 1700,
    unit: "px",
  }),
} as const;

export type RingWordsOptionSpecs = typeof ringWordsOptions;
