import type { OptionValues } from "../../format/option-spec";
import { DESIGN_FRAME } from "../../runtime/design-frame";
import type { LayoutBoxes } from "../../shared/boxes/layout-boxes";
import type { FramedOptionSpecs } from "./options";

type BoxOptions = Pick<
  OptionValues<FramedOptionSpecs>,
  "sideMargin" | "cardTop" | "cardHeight" | "cornerRadius" | "focusY"
>;

/** The take as one card with the backdrop showing around it. */
export function framedBoxes(options: BoxOptions): LayoutBoxes {
  const height = Math.min(
    options.cardHeight,
    DESIGN_FRAME.height - options.cardTop,
  );
  return {
    take: {
      box: {
        left: options.sideMargin,
        top: options.cardTop,
        width: DESIGN_FRAME.width - options.sideMargin * 2,
        height,
      },
      radius: options.cornerRadius,
      focusX: 0.5,
      focusY: options.focusY,
      zoom: 1,
    },
    slots: [],
  };
}

/** Low in the card, over the speaker's chest. */
export function framedCaptionY(options: BoxOptions): number {
  const { box } = framedBoxes(options).take;
  return box.top + box.height - 300;
}
