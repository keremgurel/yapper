import type { OptionValues } from "../../format/option-spec";
import { DESIGN_FRAME } from "../../runtime/design-frame";
import type { LayoutBoxes } from "../../shared/boxes/layout-boxes";
import type { TwoUpOptionSpecs } from "./options";

type BoxOptions = Pick<
  OptionValues<TwoUpOptionSpecs>,
  "splitAt" | "gap" | "inset" | "cornerRadius" | "cameraFocusY"
>;

/** Two equal boxes above the seam and the camera on everything below it. */
export function twoUpBoxes(options: BoxOptions): LayoutBoxes {
  const { width: frameW, height: frameH } = DESIGN_FRAME;
  const width = (frameW - options.inset * 2 - options.gap) / 2;
  const height = Math.max(0, options.splitAt - options.inset * 2);
  const box = (left: number) => ({ left, top: options.inset, width, height });
  return {
    take: {
      box: {
        left: 0,
        top: options.splitAt,
        width: frameW,
        height: frameH - options.splitAt,
      },
      radius: 0,
      focusX: 0.5,
      focusY: options.cameraFocusY,
      zoom: 1,
    },
    slots: [
      {
        slot: "left",
        box: box(options.inset),
        radius: options.cornerRadius,
        behindTake: false,
      },
      {
        slot: "right",
        box: box(options.inset + width + options.gap),
        radius: options.cornerRadius,
        behindTake: false,
      },
    ],
  };
}
