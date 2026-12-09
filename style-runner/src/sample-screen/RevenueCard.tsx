import { AreaChart } from "./AreaChart";
import { GlassCard } from "./GlassCard";
import { progress, settle } from "./motion";
import type { Rect } from "./size";

const FROM = 31400;
const TO = 48210;

/** The hero: a month's revenue counting up over a line that draws in. */
export const RevenueCard: React.FC<{ rect: Rect; t: number }> = ({
  rect,
  t,
}) => {
  const enter = settle(t, 0.1, 0.8);
  const count = progress(t, 0.35, 2.4);
  const draw = progress(t, 0.5, 2.6);
  const pill = settle(t, 2.45, 0.5);
  const ring = progress(t, 2.6, 3.4);
  const pad = Math.round(rect.w * 0.07);
  // Full size on the wide and tall cards, smaller on the narrow one.
  const type = Math.min(1, rect.w / 900);
  const value = Math.round(FROM + (TO - FROM) * count);
  return (
    <GlassCard
      rect={rect}
      style={{
        opacity: Math.min(1, enter * 1.4),
        transform: `translateY(${(1 - enter) * 40}px) scale(${0.96 + 0.04 * enter})`,
      }}
    >
      <div style={{ position: "absolute", left: pad, top: pad * 0.9 }}>
        <div
          style={{
            fontSize: 30 * Math.max(0.8, type),
            fontWeight: 500,
            color: "rgba(235, 238, 255, 0.62)",
          }}
        >
          Revenue this month
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 112 * type,
            fontWeight: 800,
            letterSpacing: -4,
            color: "#F5F6FF",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          ${value.toLocaleString("en-US")}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: pad,
          top: pad,
          padding: "10px 20px",
          borderRadius: 999,
          background: "rgba(62, 207, 142, 0.16)",
          color: "#5BE3A4",
          fontSize: 30 * Math.max(0.8, type),
          fontWeight: 700,
          opacity: pill,
          transform: `scale(${0.7 + 0.3 * pill})`,
        }}
      >
        +38%
      </div>
      <div
        style={{
          position: "absolute",
          left: pad,
          bottom: pad * 0.8,
        }}
      >
        <AreaChart
          w={rect.w - pad * 2}
          h={rect.h * 0.42}
          draw={draw}
          ring={ring}
        />
      </div>
    </GlassCard>
  );
};
