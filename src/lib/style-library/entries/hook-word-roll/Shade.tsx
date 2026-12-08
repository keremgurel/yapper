import { useOnPreviewStage } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";

/** A soft dark patch behind the sentence so light type reads on any take. */
export function Shade({ cy, height }: { cy: number; height: number }) {
  if (useOnPreviewStage()) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: -160,
        width: 1400,
        top: cy - height,
        height: height * 2,
        background: `radial-gradient(ellipse 50% 50% at 42% 50%, ${rgba("#05070D", 0.52)} 0%, ${rgba("#05070D", 0.3)} 45%, ${rgba("#05070D", 0)} 100%)`,
      }}
    />
  );
}
