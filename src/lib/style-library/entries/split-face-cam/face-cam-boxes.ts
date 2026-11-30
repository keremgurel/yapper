import type { OptionValues } from "../../format/option-spec";
import { DESIGN_FRAME } from "../../runtime/design-frame";
import { FULL_FRAME, type LayoutBoxes } from "../../shared/boxes/layout-boxes";
import type { FaceCamOptionSpecs } from "./options";

type BoxOptions = Pick<
  OptionValues<FaceCamOptionSpecs>,
  | "corner"
  | "shape"
  | "speakerWidth"
  | "sideMargin"
  | "edgeClear"
  | "cornerRadius"
  | "focusY"
>;

/** A card is a little taller than wide, so the shoulders fit under the face. */
const CARD_HEIGHT_RATIO = 1.25;

/** The screen on the whole frame and the speaker in one corner over it. */
export function faceCamBoxes(options: BoxOptions): LayoutBoxes {
  const width = options.speakerWidth;
  const circle = options.shape === "circle";
  const height = circle ? width : Math.round(width * CARD_HEIGHT_RATIO);
  const onLeft = options.corner.endsWith("Left");
  const onTop = options.corner.startsWith("top");
  return {
    take: {
      box: {
        left: onLeft
          ? options.sideMargin
          : DESIGN_FRAME.width - options.sideMargin - width,
        top: onTop
          ? options.edgeClear
          : DESIGN_FRAME.height - options.edgeClear - height,
        width,
        height,
      },
      radius: circle ? width / 2 : options.cornerRadius,
      focusX: 0.5,
      focusY: options.focusY,
      zoom: 1,
    },
    slots: [{ slot: "screen", box: FULL_FRAME, radius: 0, behindTake: true }],
  };
}

/** Captions sit over the screen, clear of the speaker: above a low one, low under a high one. */
export function faceCamCaptionY(options: BoxOptions): number {
  const { box } = faceCamBoxes(options).take;
  return options.corner.startsWith("top") ? 1440 : box.top - 120;
}
