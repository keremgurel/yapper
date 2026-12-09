import { rgba } from "../../shared/rgba";
import { scanOpacity } from "./scan-motion";

/**
 * The scan: a bright line with a glow running a little past the brackets,
 * and a faint wash trailing above it inside the box. `at` is its place, top
 * to bottom as a share of the box.
 */
export function ScanLine({ at, accent }: { at: number; accent: string }) {
  const o = scanOpacity(at);
  const pct = (at * 100).toFixed(2);
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          borderRadius: 18,
          opacity: o,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `calc(${pct}% - 45%)`,
            height: "45%",
            background: `linear-gradient(180deg, ${rgba(accent, 0)} 0%, ${rgba(accent, 0.2)} 100%)`,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: -34,
          right: -34,
          top: `${pct}%`,
          height: 4,
          marginTop: -2,
          borderRadius: 2,
          opacity: o,
          background: `linear-gradient(90deg, ${rgba(accent, 0)} 0%, ${accent} 12%, #FFFFFF 50%, ${accent} 88%, ${rgba(accent, 0)} 100%)`,
          boxShadow: `0 0 18px ${rgba(accent, 0.9)}, 0 0 44px ${rgba(accent, 0.5)}`,
        }}
      />
    </>
  );
}
