import type { StyleProps } from "../../format/style-definition";
import { DESIGN_FRAME, DesignFrame } from "../../runtime/design-frame";
import { Backdrop } from "../../shared/backdrop/Backdrop";
import type { TakeContentSpecs } from "../../shared/take-content";
import { CameraArea } from "./CameraArea";
import { halfBoxes } from "./half-boxes";
import type { HalfOptionSpecs } from "./options";
import { TopArea } from "./TopArea";

/** The camera on one side of the seam, anything on the other. Two hard-edged halves with no cards and no travel. */
export function SplitHalfAndHalf({
  options,
  content,
  slots,
}: StyleProps<HalfOptionSpecs, TakeContentSpecs>) {
  const boxes = halfBoxes(options);
  return (
    <DesignFrame style={{ backgroundColor: "#000000" }}>
      <Backdrop options={options} take={content.take} />
      {slots.top ? <TopArea box={boxes.visual}>{slots.top}</TopArea> : null}
      {content.take ? (
        <CameraArea
          take={content.take}
          box={boxes.camera}
          zoom={options.cameraZoom}
          focusY={options.cameraFocusY}
        />
      ) : null}
      {options.seamLine ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: options.splitAt - 1,
            width: DESIGN_FRAME.width,
            height: 2,
            backgroundColor: "rgba(255,255,255,0.16)",
          }}
        />
      ) : null}
    </DesignFrame>
  );
}
