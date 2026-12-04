import { interStack } from "../../shared/ink";
import { MARGIN } from "./slot-layout";

/** The fixed start of the sentence, its last line resting on `bottom`. After arriving it never moves. */
export function Stem({
  text,
  size,
  bottom,
  color,
  arrival,
}: {
  text: string;
  size: number;
  bottom: number;
  color: string;
  arrival: { t: number; y: number; blur: number };
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: MARGIN,
        right: MARGIN,
        bottom: 1920 - bottom,
        textAlign: "center",
        fontFamily: interStack,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: "-0.035em",
        color,
        textWrap: "balance",
        textShadow: "0 2px 24px rgba(0,0,0,0.45)",
        opacity: arrival.t,
        transform: `translateY(${arrival.y.toFixed(2)}px)`,
        filter:
          arrival.blur > 0 ? `blur(${arrival.blur.toFixed(2)}px)` : undefined,
      }}
    >
      {text}
    </div>
  );
}
