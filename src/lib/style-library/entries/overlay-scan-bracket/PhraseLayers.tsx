import type { CSSProperties } from "react";

/**
 * The phrase twice over, filling the box: a soft copy below the scan line
 * and a sharp copy above it, so the scan leaves the phrase in focus behind
 * it. `resolved` is the scan line's place, top to
 * bottom as a share of the box.
 */
export function PhraseLayers({
  text,
  size,
  padding,
  resolved,
  color,
}: {
  text: string;
  size: number;
  padding: string;
  resolved: number;
  color: string;
}) {
  const r = resolved * 100;
  const layer: CSSProperties = {
    position: "absolute",
    inset: 0,
    padding,
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    whiteSpace: "nowrap",
    color,
  };
  const sharp = `linear-gradient(180deg, #000 ${(r - 7).toFixed(2)}%, transparent ${r.toFixed(2)}%)`;
  const soft = `linear-gradient(180deg, transparent ${(r - 7).toFixed(2)}%, #000 ${r.toFixed(2)}%)`;
  return (
    <>
      {r < 100 ? (
        <div
          style={{
            ...layer,
            opacity: 0.5,
            filter: `blur(${(0.08 * size).toFixed(1)}px)`,
            maskImage: soft,
            WebkitMaskImage: soft,
          }}
        >
          {text}
        </div>
      ) : null}
      {r > 0 ? (
        <div
          style={{
            ...layer,
            textShadow: "0 2px 18px rgba(0,0,0,0.4), 0 1px 3px rgba(0,0,0,0.3)",
            maskImage: r >= 108 ? undefined : sharp,
            WebkitMaskImage: r >= 108 ? undefined : sharp,
          }}
        >
          {text}
        </div>
      ) : null}
    </>
  );
}
