import { colorOption, numberOption } from "../../format/option-builders";

export const faceCarouselOptions = {
  bracketColor: colorOption({
    label: "Bracket colour",
    help: "The four corner marks the faces stop in. White is the camera look; a brand colour works too.",
    default: "#FFFFFF",
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The quote, and the name under it in a softer shade.",
    default: "#FFFFFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the bracket on the full frame. The faces queue about 350 px above and below it. Around 1400 sits on the chest.",
    default: 1400,
    min: 500,
    max: 1500,
    unit: "px",
  }),
} as const;

export type FaceCarouselOptionSpecs = typeof faceCarouselOptions;
