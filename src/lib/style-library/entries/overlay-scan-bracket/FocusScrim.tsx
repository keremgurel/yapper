import { useOnPreviewStage } from "../../runtime/style-runtime";

/**
 * A soft dark pool behind the brackets so the white phrase reads over a
 * bright take. No edge, and none on the gallery stage.
 */
export function FocusScrim({
  centerY,
  height,
  strength,
}: {
  centerY: number;
  height: number;
  strength: number;
}) {
  if (useOnPreviewStage()) return null;
  const h = height + 480;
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
          "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0.22) 50%, rgba(0,0,0,0) 100%)",
      }}
    />
  );
}
