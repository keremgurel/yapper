"use client";
import { useOnPreviewStage } from "../../runtime/style-runtime";

import { GROUP } from "./dial-layout";

/**
 * A soft dark pool behind the dial so the thin number and the ruler read over
 * any take, with the faint dotted canvas of a design tool fading out at its
 * edges. No hard panel: the take still shows around it.
 */
export function DialScrim({ top, opacity }: { top: number; opacity: number }) {
  if (useOnPreviewStage()) return null;
  const h = GROUP.height + 260;
  const mask =
    "radial-gradient(ellipse 46% 42% at 50% 60%, #000 20%, transparent 100%)";
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: 1080,
        top: top - 130,
        height: h,
        opacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 62% 50% at 50% 50%, rgba(9,10,13,0.72) 0%, rgba(9,10,13,0.5) 55%, rgba(9,10,13,0) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.13) 1.3px, transparent 1.6px)",
          backgroundSize: "30px 30px",
          backgroundPosition: "15px 15px",
          WebkitMaskImage: mask,
          maskImage: mask,
        }}
      />
    </div>
  );
}
