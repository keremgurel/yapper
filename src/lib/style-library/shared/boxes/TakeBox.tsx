import { useStyleMedia } from "../../runtime/style-runtime";
import type { TakeBoxSpec } from "./layout-boxes";

/** The take cropped to fill its box, hard-edged, with the box's corners. */
export function TakeBox({
  take,
  spec,
  shadow = false,
}: {
  take: string;
  spec: TakeBoxSpec;
  /** A soft shadow, for a take that floats over a clip. */
  shadow?: boolean;
}) {
  const { Video } = useStyleMedia();
  const focus = `${spec.focusX * 100}% ${spec.focusY * 100}%`;
  return (
    <div
      style={{
        position: "absolute",
        ...spec.box,
        overflow: "hidden",
        borderRadius: spec.radius,
        boxShadow: shadow ? "0 18px 48px rgba(0,0,0,0.45)" : undefined,
      }}
    >
      <Video
        src={take}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: focus,
          transform: `scale(${spec.zoom})`,
          transformOrigin: focus,
        }}
      />
    </div>
  );
}
