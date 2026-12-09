import { useOnPreviewStage } from "../../runtime/style-runtime";

/**
 * A soft dark pool behind the word so white type reads over a bright take.
 * It has no edge and fades out before the face. Left out on the gallery stage.
 */
export function CloseScrim({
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
          "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0.22) 48%, rgba(0,0,0,0) 100%)",
      }}
    />
  );
}
