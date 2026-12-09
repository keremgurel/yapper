import { interStack } from "../../../shared/ink";
import { rgba } from "../../../shared/rgba";
import { type MiniProps, pick } from "./mini-props";
import { TextBar } from "./TextBar";

const FIGURES = ["$8.2k", "12,480", "94%", "3.1x", "$640", "2.4M"];

/** A single figure with a label bar over it and a small rising badge. */
export function StatMini({ accent, ink, variant }: MiniProps) {
  const up = Math.round(6 + pick(variant, 3) * 40);
  return (
    <>
      <TextBar width={96} ink={ink} />
      <div
        style={{
          marginTop: 18,
          fontFamily: interStack,
          fontSize: 66,
          fontWeight: 800,
          letterSpacing: "-0.05em",
          lineHeight: 1,
          color: ink,
        }}
      >
        {FIGURES[variant % FIGURES.length]}
      </div>
      <div
        style={{
          marginTop: 16,
          alignSelf: "flex-start",
          padding: "6px 14px",
          borderRadius: 999,
          background: rgba(accent, 0.14),
          color: accent,
          fontFamily: interStack,
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: "-0.01em",
        }}
      >
        {`+${up}%`}
      </div>
    </>
  );
}
