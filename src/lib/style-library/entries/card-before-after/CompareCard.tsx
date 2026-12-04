import { rgba } from "../../shared/rgba";
import { SliderHandle } from "./SliderHandle";
import type { SliderPose } from "./slider-motion";
import { VersionPicture } from "./VersionPicture";
import { VersionTag } from "./VersionTag";

const FRAME_PX = 10;
const RADIUS = 34;

/**
 * The framed card: the before picture underneath, the after picture on top
 * revealed up to the divider, and the divider's handle over both. It fills
 * whatever box it is put in.
 */
export function CompareCard({
  before,
  after,
  beforeLabel,
  afterLabel,
  pose,
  handleColor,
  frameColor,
}: {
  before: string | null;
  after: string;
  beforeLabel: string;
  afterLabel: string;
  pose: SliderPose;
  handleColor: string;
  frameColor: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        padding: FRAME_PX,
        boxSizing: "border-box",
        borderRadius: RADIUS,
        background: frameColor,
        boxShadow: `inset 0 1px 0 ${rgba("#FFFFFF", 0.5)}, 0 24px 60px rgba(0,0,0,0.42), 0 4px 14px rgba(0,0,0,0.24)`,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: RADIUS - FRAME_PX,
          overflow: "hidden",
          background: "#111214",
          isolation: "isolate",
        }}
      >
        <VersionPicture src={before ?? after} untreated={!before}>
          <VersionTag label={beforeLabel} side="right" lit={false} />
        </VersionPicture>
        <VersionPicture src={after} revealTo={pose.at}>
          <VersionTag label={afterLabel} side="left" lit />
        </VersionPicture>
        <SliderHandle pose={pose} color={handleColor} />
      </div>
    </div>
  );
}
