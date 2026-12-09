import { GlassCard } from "./GlassCard";
import { settle } from "./motion";
import type { Rect } from "./size";

/** A quieter card with one label and one number. */
export const StatChip: React.FC<{
  rect: Rect;
  t: number;
  delay: number;
  label: string;
  value: string;
  tint: string;
  /** Tilt and dim it, for a card peeking from behind the hero. */
  behind?: { angle: number; dx: number; dy: number };
}> = ({ rect, t, delay, label, value, tint, behind }) => {
  const enter = settle(t, delay, 0.8);
  const tilt = behind
    ? `translate(${behind.dx}px, ${behind.dy}px) rotate(${behind.angle}deg) scale(0.92)`
    : "";
  return (
    <GlassCard
      rect={rect}
      radius={28}
      style={{
        opacity: Math.min(1, enter * 1.4) * (behind ? 0.7 : 1),
        transform: `${tilt} translateY(${(1 - enter) * 30}px)`,
        filter: behind ? "blur(1.5px)" : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 34,
          top: 30,
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{ width: 16, height: 16, borderRadius: 8, background: tint }}
        />
        <div
          style={{
            fontSize: 28,
            fontWeight: 500,
            color: "rgba(235, 238, 255, 0.62)",
          }}
        >
          {label}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 34,
          bottom: 26,
          fontSize: 64,
          fontWeight: 800,
          letterSpacing: -2,
          color: "#F5F6FF",
        }}
      >
        {value}
      </div>
    </GlassCard>
  );
};
