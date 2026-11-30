import type { OptionValues } from "../../format/option-spec";
import { DESIGN_FRAME } from "../../runtime/design-frame";
import type { FrameBox } from "../../shared/boxes/layout-boxes";
import type { HalfOptionSpecs } from "./options";

type BoxOptions = Pick<
  OptionValues<HalfOptionSpecs>,
  "cameraSide" | "splitAt" | "visualInset"
>;

export interface HalfBoxes {
  camera: FrameBox;
  visual: FrameBox;
}

/** The camera on one side of the seam and the open area on the other. */
export function halfBoxes(options: BoxOptions): HalfBoxes {
  const { width, height } = DESIGN_FRAME;
  const seam = options.splitAt;
  const inset = options.visualInset;
  const above: FrameBox = { left: 0, top: 0, width, height: seam };
  const below: FrameBox = { left: 0, top: seam, width, height: height - seam };
  const cameraOnTop = options.cameraSide === "top";
  const open = cameraOnTop ? below : above;
  return {
    camera: cameraOnTop ? above : below,
    visual: {
      left: inset,
      top: open.top + inset,
      width: width - inset * 2,
      height: Math.max(0, open.height - inset * 2),
    },
  };
}

/**
 * Next to the seam, on the camera: the other side may be a white screenshot.
 * Under the seam when the camera is below it, above it when the camera is on
 * top.
 */
export function halfCaptionY(options: BoxOptions): number {
  return options.cameraSide === "top"
    ? options.splitAt - 96
    : options.splitAt + 48;
}
