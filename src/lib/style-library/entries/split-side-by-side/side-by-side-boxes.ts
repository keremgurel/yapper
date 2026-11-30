import type { OptionValues } from "../../format/option-spec";
import { DESIGN_FRAME } from "../../runtime/design-frame";
import type { LayoutBoxes } from "../../shared/boxes/layout-boxes";
import type { SideBySideOptionSpecs } from "./options";

type BoxOptions = Pick<
  OptionValues<SideBySideOptionSpecs>,
  "speakerSide" | "speakerShare" | "focusX"
>;

/** Two full-height columns: the speaker in one, a clip in the other. */
export function sideBySideBoxes(options: BoxOptions): LayoutBoxes {
  const { width: frameW, height: frameH } = DESIGN_FRAME;
  const speakerWidth = Math.round(frameW * options.speakerShare);
  const onLeft = options.speakerSide === "left";
  const column = (left: number, width: number) => ({
    left,
    top: 0,
    width,
    height: frameH,
  });
  return {
    take: {
      box: column(onLeft ? 0 : frameW - speakerWidth, speakerWidth),
      radius: 0,
      focusX: options.focusX,
      focusY: 0.5,
      zoom: 1,
    },
    slots: [
      {
        slot: "side",
        box: column(onLeft ? speakerWidth : 0, frameW - speakerWidth),
        radius: 0,
        behindTake: false,
      },
    ],
  };
}
