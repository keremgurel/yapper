import type { FrameBox } from "../../shared/boxes/layout-boxes";
import { useStyleMedia } from "../../runtime/style-runtime";

/**
 * The take cropped to fill the camera's side of the seam. Its own shape is not
 * kept: the area is wider than it is tall, so the sides stay and the top and
 * bottom of the take go.
 */
export function CameraArea({
  take,
  box,
  zoom,
  focusY,
}: {
  take: string;
  box: FrameBox;
  zoom: number;
  focusY: number;
}) {
  const { Video } = useStyleMedia();
  return (
    <div
      style={{
        position: "absolute",
        ...box,
        overflow: "hidden",
      }}
    >
      <Video
        src={take}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: `50% ${focusY * 100}%`,
          transform: `scale(${zoom})`,
          transformOrigin: `50% ${focusY * 100}%`,
        }}
      />
    </div>
  );
}
