import { interStack } from "../../shared/ink";
import { inkOn } from "./contrast";
import { fitNumberSize } from "./fit-number";

/** The back: the label again, small, and the result big, the "how much". */
export function CardBack({
  label,
  result,
  width,
  color,
  resultColor,
  numberScale,
  labelIn,
}: {
  label: string;
  result: string;
  width: number;
  color: string;
  resultColor: string;
  numberScale: number;
  labelIn: number;
}) {
  const ink = inkOn(color);
  const pad = Math.round(width * 0.1);
  const small = Math.round(Math.max(20, width * 0.088));
  const numberSize = fitNumberSize(
    result,
    // Room for the 108% landing scale, so the number never touches the edge.
    (width - 2 * pad) / 1.08,
    Math.round(width * 0.46),
    36,
  );
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 40%, rgba(0,0,0,0.04) 100%), ${color}`,
        boxShadow:
          "inset 0 0 0 1.5px rgba(0,0,0,0.06), inset 0 2px 0 rgba(255,255,255,0.9)",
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
          alignItems: "flex-start",
          gap: Math.round(small * 0.5),
          fontSize: small,
          fontWeight: 700,
          lineHeight: 1.15,
          letterSpacing: "0.02em",
          color: ink.soft,
          opacity: labelIn,
          transform: `translateY(${((1 - labelIn) * 14).toFixed(2)}px)`,
        }}
      >
        <span
          style={{
            flex: "none",
            width: Math.round(small * 0.5),
            height: Math.round(small * 0.5),
            marginTop: Math.round(small * 0.3),
            borderRadius: "50%",
            background: resultColor,
          }}
        />
        <span style={{ overflowWrap: "anywhere" }}>{label}</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: pad,
          right: pad,
          bottom: Math.round(pad * 0.85),
          fontSize: numberSize,
          fontWeight: 900,
          lineHeight: 0.9,
          letterSpacing: "-0.06em",
          whiteSpace: "nowrap",
          color: resultColor,
          transform: `scale(${numberScale.toFixed(4)})`,
          transformOrigin: "left bottom",
        }}
      >
        {result}
      </div>
    </div>
  );
}
