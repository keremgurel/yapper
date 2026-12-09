import { useOnPreviewStage } from "../../runtime/style-runtime";

/** A soft dark pool behind the faces and words over footage. Left out on the gallery stage. */
export function CarouselScrim({
  centerY,
  strength,
}: {
  centerY: number;
  strength: number;
}) {
  if (useOnPreviewStage()) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: -200,
        right: -200,
        top: centerY - 520,
        height: 1040,
        opacity: strength,
        background:
          "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0) 100%)",
      }}
    />
  );
}
