import { useOnPreviewStage } from "../../runtime/style-runtime";

/**
 * A soft dark pool behind the line so white type reads over a bright take.
 * It has no edge, and it is left out on the gallery stage, which is dark.
 */
export function StatScrim({
  centerY,
  height,
  strength,
}: {
  centerY: number;
  height: number;
  strength: number;
}) {
  if (useOnPreviewStage()) return null;
  const h = height + 380;
  return (
    <div
      style={{
        position: "absolute",
        left: -140,
        right: -140,
        top: centerY - h / 2,
        height: h,
        opacity: strength,
        background:
          "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0) 100%)",
      }}
    />
  );
}
