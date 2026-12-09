import { defineStyle, type StyleProps } from "../../format/style-definition";
import { SAMPLE_CLIP_NARROW, SAMPLE_TAKE } from "../../samples/sample-take";
import { BoxesLayout } from "../../shared/boxes/BoxesLayout";
import { interFont } from "../../shared/ink";
import { takeContent, type TakeContentSpecs } from "../../shared/take-content";
import { sideBySideOptions, type SideBySideOptionSpecs } from "./options";
import { sideBySideBoxes } from "./side-by-side-boxes";

/** The speaker on one side of the frame, a clip on the other. */
function SplitSideBySide({
  options,
  content,
  slots,
}: StyleProps<SideBySideOptionSpecs, TakeContentSpecs>) {
  return (
    <BoxesLayout
      boxes={sideBySideBoxes(options)}
      backdrop={options}
      take={content.take}
      slots={slots}
    />
  );
}

export const splitSideBySide = defineStyle({
  id: "splits.side-by-side",
  version: 1,
  name: "Side by side",
  category: "splits",
  weight: "native",
  summary:
    "The frame cut down the middle: the speaker on one side for its whole height, a clip on the other. For reacting to something as it plays.",
  output: "video",
  layer: "frame",
  fonts: [interFont([600, 700, 800])],
  options: sideBySideOptions,
  content: takeContent,
  slots: {
    side: { label: "Other side", accepts: ["overlays"] },
  },
  rules: [
    {
      rule: "Both columns run the whole height of the frame, hard-edged, with no gap.",
      why: "Added for the library. Not measured off an approved reference.",
    },
    {
      rule: "The take is cropped at the sides to fit its column, so the speaker has to be near the middle of the shot.",
    },
    {
      rule: "A vertical clip fits the other side. A wide one loses most of its width here.",
    },
  ],
  preview: {
    durationS: 4,
    posterS: 2,
    content: { take: SAMPLE_TAKE },
    slots: {
      side: { styleId: "overlays.media", content: { src: SAMPLE_CLIP_NARROW } },
    },
  },
  Component: SplitSideBySide,
});
