import { useOnPreviewStage } from "../../runtime/style-runtime";
/**
 * A soft dark pool behind the hook so white type reads over a bright take.
 * It has no edge and fades out before the face.
 */
export function HookScrim({
  centerY,
  height,
  strength,
}: {
  centerY: number;
  height: number;
  strength: number;
}) {
  if (useOnPreviewStage()) return null;
  const h = height + 420;
  return (
    <div
      style={{
        position: "absolute",
        left: -120,
        right: -120,
        top: centerY - h / 2,
        height: h,
        opacity: strength,
        background:
          "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.46) 0%, rgba(0,0,0,0.24) 48%, rgba(0,0,0,0) 100%)",
      }}
    />
  );
}
