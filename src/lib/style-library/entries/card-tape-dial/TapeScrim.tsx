import { useOnPreviewStage } from "../../runtime/style-runtime";

/** A soft dark pool behind the readout and label over footage. Left out on the gallery stage. */
export function TapeScrim({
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
        left: -160,
        right: -160,
        top: centerY - 520,
        height: 960,
        opacity: strength,
        background:
          "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.18) 55%, rgba(0,0,0,0) 100%)",
      }}
    />
  );
}
