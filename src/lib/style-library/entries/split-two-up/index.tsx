import { defineStyle, type StyleProps } from "../../format/style-definition";
import { SAMPLE_CLIP, SAMPLE_TAKE } from "../../samples/sample-take";
import { BoxesLayout } from "../../shared/boxes/BoxesLayout";
import { interFont } from "../../shared/ink";
import { takeContent, type TakeContentSpecs } from "../../shared/take-content";
import { twoUpOptions, type TwoUpOptionSpecs } from "./options";
import { twoUpBoxes } from "./two-up-boxes";

/** Two clips side by side over the camera. */
function SplitTwoUp({
  options,
  content,
  slots,
}: StyleProps<TwoUpOptionSpecs, TakeContentSpecs>) {
  return (
    <BoxesLayout
      boxes={twoUpBoxes(options)}
      backdrop={options}
      take={content.take}
      slots={slots}
    />
  );
}

export const splitTwoUp = defineStyle({
  id: "splits.two-up",
  version: 1,
  name: "Two up",
  category: "splits",
  weight: "native",
  summary:
    "Two clips or screenshots next to each other over the camera, for a before and after or two things to compare.",
  output: "video",
  layer: "frame",
  fonts: [interFont([600, 700, 800])],
  options: twoUpOptions,
  content: takeContent,
  slots: {
    left: { label: "Left", accepts: ["overlays", "cards"] },
    right: { label: "Right", accepts: ["overlays", "cards"] },
  },
  // Just under the seam, on the camera, as in the half-and-half split.
  captionY: (options) => options.splitAt + 48,
  rules: [
    {
      rule: "The two boxes are the same size, so neither reads as the main one.",
      why: "Added for the library. Not measured off an approved reference.",
    },
    {
      rule: "Each box is tall and narrow. A phone screenshot or a vertical clip fits it; a wide chart is better in a layout with one box.",
    },
    {
      rule: "Captions sit just under the seam, on the camera.",
      why: "Carried over from the half-and-half split.",
    },
  ],
  preview: {
    durationS: 4,
    posterS: 2,
    content: { take: SAMPLE_TAKE },
    slots: {
      left: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
      right: { styleId: "overlays.media", content: { src: SAMPLE_CLIP } },
    },
  },
  Component: SplitTwoUp,
});
