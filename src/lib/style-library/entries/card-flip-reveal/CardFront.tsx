import { interStack } from "../../shared/ink";
import { inkOn } from "./contrast";

/** A small turning arrow in the corner: this card has another side. */
function TurnMark({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <path
        d="M18.5 2.8v4.4h-4.4M5.5 21.2v-4.4h4.4"
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The front: the card's number, a turn mark and the label, the "what". */
export function CardFront({
  index,
  label,
  width,
  color,
}: {
  index: number;
  label: string;
  width: number;
  color: string;
}) {
  const ink = inkOn(color);
  const pad = Math.round(width * 0.1);
  const labelSize = Math.round(Math.min(50, Math.max(30, width * 0.135)));
  const small = Math.round(Math.max(18, width * 0.075));
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.22) 100%), ${color}`,
        boxShadow:
          "inset 0 0 0 1.5px rgba(255,255,255,0.1), inset 0 2px 0 rgba(255,255,255,0.1)",
        fontFamily: interStack,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: pad,
          right: pad,
          top: pad,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: small,
          fontWeight: 700,
          letterSpacing: "0.04em",
          color: ink.soft,
        }}
      >
        <span>{String(index + 1).padStart(2, "0")}</span>
        <TurnMark size={Math.round(small * 1.2)} color={ink.soft} />
      </div>
      <div
        style={{
          position: "absolute",
          left: pad,
          right: pad,
          bottom: pad,
          fontSize: labelSize,
          fontWeight: 800,
          lineHeight: 1.06,
          letterSpacing: "-0.025em",
          color: ink.text,
          overflowWrap: "anywhere",
        }}
      >
        {label}
      </div>
    </div>
  );
}
