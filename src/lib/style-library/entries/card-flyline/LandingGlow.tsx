import { rgba } from "../../shared/rgba";
import type { CardRect } from "./arc-geometry";

const SIZE = 640;

/**
 * A soft glow behind the landing card, from the orb-flyline-relay recipe:
 * it lights with the card and swells once on the landing frame, 1 + 1.6x as
 * bright and 12% larger, then settles back.
 */
export function LandingGlow({
  rect,
  color,
  lit,
  surge,
}: {
  rect: CardRect;
  color: string;
  lit: number;
  surge: number;
}) {
  if (lit <= 0) return null;
  const strength = Math.min(1, 0.32 * lit * (1 + 1.6 * surge));
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x + rect.w / 2 - SIZE / 2,
        top: rect.y + rect.h / 2 - SIZE / 2,
        width: SIZE,
        height: SIZE,
        borderRadius: "50%",
        transform: `scale(${(1 + 0.12 * surge).toFixed(4)})`,
        background: `radial-gradient(circle, ${rgba(color, 0.7 * strength)} 0%, ${rgba(color, 0.28 * strength)} 35%, ${rgba(color, 0)} 70%)`,
      }}
    />
  );
}
