import { useOnPreviewStage } from "../../runtime/style-runtime";
/**
 * A soft dark wash from `top` down to the bottom of the frame, so white
 * numbers read over a bright take without a box around them.
 */
export function LowerScrim({ top }: { top: number }) {
  if (useOnPreviewStage()) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        bottom: 0,
        background:
          "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.34) 35%, rgba(0,0,0,0.58) 100%)",
      }}
    />
  );
}
