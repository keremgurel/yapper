import { rgba } from "../../shared/rgba";
import { particles } from "./burst-particles";

/** The click's burst: a thin ring and a scatter of dots from the button's middle. */
export function Burst({
  x,
  y,
  p,
  accent,
}: {
  x: number;
  y: number;
  p: number;
  accent: string;
}) {
  if (p <= 0 || p >= 1) return null;
  const ring = 96 + 190 * (1 - (1 - p) ** 3);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - ring / 2,
          top: y - ring / 2,
          width: ring,
          height: ring,
          borderRadius: "50%",
          boxSizing: "border-box",
          border: `${(4 * (1 - p) + 1).toFixed(2)}px solid ${rgba(accent, 0.8 * (1 - p))}`,
        }}
      />
      {particles(p).map((d, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x + d.x - d.size / 2,
            top: y + d.y - d.size / 2,
            width: d.size,
            height: d.size,
            borderRadius: "50%",
            background: d.white ? "#FFFFFF" : accent,
            opacity: d.opacity,
            boxShadow: `0 0 ${d.size}px ${rgba(accent, 0.7)}`,
          }}
        />
      ))}
    </>
  );
}
