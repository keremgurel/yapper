import { useOnPreviewStage } from "../../runtime/style-runtime";
/**
 * A soft dark pool behind the title so white type reads over a bright take.
 * It has no edge: a radial fade that is gone well before the face.
 */
export function TitleScrim({
  centerY,
  height,
  strength,
}: {
  centerY: number;
  height: number;
  strength: number;
}) {
  if (useOnPreviewStage()) return null;
  const h = height + 360;
  return (
    <div
      style={{
        position: "absolute",
        left: -60,
        right: -60,
        top: centerY - h / 2,
        height: h,
        opacity: strength,
        background:
          "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.22) 45%, rgba(0,0,0,0) 100%)",
      }}
    />
  );
}
