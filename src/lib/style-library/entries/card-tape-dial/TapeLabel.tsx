import { faintTextShadow, interStack } from "../../shared/ink";
import type { Shown } from "./tape-motion";

/** The words under the tape that say what the value counts. */
export function TapeLabel({
  text,
  shown,
  color,
  top,
}: {
  text: string;
  shown: Shown;
  color: string;
  top: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: -480,
        width: 960,
        top,
        textAlign: "center",
        fontFamily: interStack,
        fontSize: 50,
        fontWeight: 600,
        letterSpacing: "-0.02em",
        lineHeight: 1.15,
        color,
        textShadow: faintTextShadow,
        opacity: shown.opacity * 0.9,
        transform: `translateY(${shown.rise.toFixed(2)}px)`,
        filter:
          shown.blur > 0.05 ? `blur(${shown.blur.toFixed(2)}px)` : undefined,
      }}
    >
      {text}
    </div>
  );
}
