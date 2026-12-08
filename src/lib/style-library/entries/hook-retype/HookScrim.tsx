import { useOnPreviewStage } from "../../runtime/style-runtime";
/**
 * A soft dark pool behind the line so it reads over a bright take. It has no
 * edge: a radial fade that is gone well before the face.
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
  const h = height + 380;
  return (
    <div
      style={{
        position: "absolute",
        left: -80,
        right: -80,
        top: centerY - h / 2,
        height: h,
        opacity: strength,
        background:
          "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.46) 0%, rgba(0,0,0,0.24) 45%, rgba(0,0,0,0) 100%)",
      }}
    />
  );
}
