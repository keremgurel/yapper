import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { valueFontSize, type CardRect } from "./arc-geometry";

const SHEEN =
  "linear-gradient(180deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.02) 100%)";
const DROP_SHADOW = "0 24px 60px rgba(0,0,0,0.38)";

/**
 * One dark glass card with a label and a number. `pulse` lights the landing
 * card: an outer glow and a bright rim in the glow colour, and a faint lift
 * of the face, all fading to a quarter so the card stays marked as reached.
 */
export function StatCard({
  rect,
  label,
  value,
  enter,
  risePx,
  cardColor,
  glowColor,
  rimColor,
  pulse = 0,
}: {
  rect: CardRect;
  label: string;
  value: string;
  enter: number;
  risePx: number;
  cardColor: string;
  glowColor: string;
  rimColor: string;
  pulse?: number;
}) {
  if (enter <= 0) return null;
  const glow =
    pulse > 0 ? `, 0 0 34px 6px ${rgba(glowColor, 0.5 * pulse)}` : "";
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        boxSizing: "border-box",
        opacity: enter,
        transform: `translateY(${((1 - enter) * risePx).toFixed(2)}px)`,
        borderRadius: 28,
        background: `${SHEEN}, ${rgba(cardColor, 0.8)}`,
        border: "1px solid rgba(255,255,255,0.12)",
        boxShadow: `${DROP_SHADOW}, inset 0 1px 0 rgba(255,255,255,0.14)${glow}`,
        padding: "30px 36px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        fontFamily: interStack,
        color: "#FFFFFF",
      }}
    >
      {pulse > 0 ? (
        <div
          style={{
            position: "absolute",
            inset: -1,
            borderRadius: 28,
            border: `1.5px solid ${rgba(rimColor, 0.9 * pulse)}`,
            background: rgba(rimColor, 0.05 * pulse),
          }}
        />
      ) : null}
      <div
        style={{
          fontSize: 32,
          fontWeight: 600,
          lineHeight: 1.1,
          color: "rgba(255,255,255,0.62)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: valueFontSize(value),
          fontWeight: 800,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </div>
    </div>
  );
}
