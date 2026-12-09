import { rgba } from "../../shared/rgba";
import { BAR_H } from "./TapeBar";

/**
 * The fixed pointer in the middle of the tape: an accent needle across the
 * bar with a small rounded notch above it, the one thing that never moves.
 */
export function Pointer({ accent, glow }: { accent: string; glow: number }) {
  const top = -BAR_H / 2 - 22;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: -7,
          top,
          width: 14,
          height: BAR_H + 22 - 20,
          borderRadius: 7,
          background: accent,
          boxShadow: `0 0 0 3px ${rgba("#FFFFFF", 0.9)}, 0 6px 16px ${rgba(accent, 0.35 + 0.35 * glow)}, 0 0 ${30 * glow}px ${rgba(accent, 0.6 * glow)}`,
        }}
      />
      <svg
        width={44}
        height={30}
        viewBox="0 0 44 30"
        aria-hidden
        style={{ position: "absolute", left: -22, top: top - 30 }}
      >
        <path
          d="M6 4 Q22 2 38 4 Q41 5 39 8 L24.5 26 Q22 29 19.5 26 L5 8 Q3 5 6 4 Z"
          fill={accent}
          stroke="#FFFFFF"
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
}
