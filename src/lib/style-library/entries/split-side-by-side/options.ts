import { enumOption, numberOption } from "../../format/option-builders";
import { backdropOptions } from "../../shared/backdrop/backdrop-options";

/**
 * The frame cut down the middle: the speaker on one side for its whole
 * height, a clip on the other. These defaults are a starting point, not
 * measured off an approved reference yet.
 */
export const sideBySideOptions = {
  ...backdropOptions("glow"),
  speakerSide: enumOption({
    label: "Speaker side",
    default: "left",
    choices: [
      { value: "left", label: "Left" },
      { value: "right", label: "Right" },
    ],
  }),
  speakerShare: numberOption({
    label: "Speaker width",
    help: "How much of the frame's width the speaker takes. 0.5 is half.",
    default: 0.5,
    min: 0.3,
    max: 0.7,
    step: 0.02,
    unit: "ratio",
  }),
  focusX: numberOption({
    label: "Camera focus",
    help: "Which part of the take stays in the speaker's side. 0 is the left, 1 the right.",
    default: 0.5,
    min: 0,
    max: 1,
    step: 0.02,
    unit: "ratio",
  }),
} as const;

export type SideBySideOptionSpecs = typeof sideBySideOptions;
