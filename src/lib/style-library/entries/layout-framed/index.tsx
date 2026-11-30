import { defineStyle, type StyleProps } from "../../format/style-definition";
import { SAMPLE_TAKE } from "../../samples/sample-take";
import { BoxesLayout } from "../../shared/boxes/BoxesLayout";
import { takeContent, type TakeContentSpecs } from "../../shared/take-content";
import { framedBoxes, framedCaptionY } from "./framed-boxes";
import { framedOptions, type FramedOptionSpecs } from "./options";

/** The take in a rounded card on a backdrop, with nothing else on screen. */
function FramedTake({
  options,
  content,
  slots,
}: StyleProps<FramedOptionSpecs, TakeContentSpecs>) {
  return (
    <BoxesLayout
      boxes={framedBoxes(options)}
      backdrop={options}
      take={content.take}
      slots={slots}
    />
  );
}

export const framedTake = defineStyle({
  id: "layouts.framed",
  version: 1,
  name: "Framed",
  category: "layouts",
  weight: "native",
  summary:
    "The take in a rounded card with a margin around it, on the blurred take, a dotted grid or a flat colour.",
  output: "video",
  layer: "frame",
  fonts: [],
  options: framedOptions,
  content: takeContent,
  captionY: framedCaptionY,
  rules: [
    {
      rule: "One card and nothing else. The margin is the whole effect, so it stays even on both sides.",
      why: "Added for the library. Not measured off an approved reference.",
    },
    {
      rule: "The card stops 350 px short of the bottom of the frame by default, where a phone shows the app's own caption and buttons.",
      why: "Added for the library.",
    },
    {
      rule: "Captions sit low in the card, on the speaker, not on the backdrop under it.",
    },
  ],
  preview: {
    durationS: 3,
    posterS: 1.5,
    content: { take: SAMPLE_TAKE },
  },
  Component: FramedTake,
});
