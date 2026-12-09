import { rgba } from "../../shared/rgba";

/**
 * The accent light behind the plate. It sits under the glass, so the plate's
 * backdrop blur spreads it into a warm edge, and it breathes with `glow`.
 */
export function BackGlow({
  centerY,
  width,
  height,
  glow,
  accent,
}: {
  centerY: number;
  width: number;
  height: number;
  glow: number;
  accent: string;
}) {
  const w = width * 1.35 + 160;
  const h = height * 1.9 + 160;
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - w / 2,
        top: centerY - h / 2,
        width: w,
        height: h,
        borderRadius: "50%",
        opacity: glow,
        transform: `scale(${(0.94 + 0.08 * glow).toFixed(4)})`,
        background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(accent, 0.55)} 0%, ${rgba(accent, 0.26)} 38%, ${rgba(accent, 0.08)} 64%, ${rgba(accent, 0)} 82%)`,
      }}
    />
  );
}
