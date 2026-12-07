import type { CSSProperties } from "react";
import { lerp } from "../../runtime/easing";
import { rgba } from "../../shared/rgba";
import { SMALL_CANVAS } from "./gradient-css";
import type { GradientPalette } from "./palettes";
import type { SlamState } from "./slam-motion";

const blob = (
  place: CSSProperties,
  color: string,
  alpha: number,
  stop: number,
): CSSProperties => ({
  position: "absolute",
  borderRadius: "50%",
  filter: "blur(15px)",
  background: `radial-gradient(circle, ${rgba(color, alpha)} 0%, ${rgba(color, 0)} ${stop}%)`,
  ...place,
});

/**
 * Soft light that rises from below the frame before the slam, then gets
 * pressed into an afterglow. Drawn on the small canvas, so its blur is about
 * 60 px at full size for a quarter of the cost.
 */
export function Bloom({
  slam,
  palette,
}: {
  slam: SlamState;
  palette: GradientPalette;
}) {
  const { rise, flip, squash, drift, driftSlow } = slam;
  if (rise <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: SMALL_CANVAS.width,
        height: SMALL_CANVAS.height,
        transform: `scale(${SMALL_CANVAS.scale})`,
        transformOrigin: "0 0",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "-10%",
          transform: `translateY(${lerp(32, -6, rise)}%) scale(${lerp(1, 1.25, rise) * (1 - 0.06 * squash)})`,
          opacity: lerp(1, 0.4, flip) * Math.min(1, rise * 2.5),
        }}
      >
        <div
          style={blob(
            { left: "-4%", bottom: "-22%", width: "108%", height: "78%" },
            palette.bloom.body,
            0.85,
            68,
          )}
        />
        <div
          style={blob(
            {
              left: "12%",
              bottom: "-8%",
              width: "76%",
              height: "54%",
              transform: `translateX(${driftSlow * 6}%)`,
            },
            palette.bloom.body,
            0.55,
            64,
          )}
        />
        <div
          style={blob(
            {
              left: "22%",
              bottom: "4%",
              width: "56%",
              height: "40%",
              transform: `translateX(${drift * 8}%)`,
            },
            palette.bloom.core,
            0.9,
            66,
          )}
        />
        <div
          style={{
            ...blob(
              { left: "-14%", bottom: "-14%", width: "72%", height: "52%" },
              "#FFFFFF",
              0.35,
              62,
            ),
            opacity: 1 - flip,
          }}
        />
      </div>
    </div>
  );
}
