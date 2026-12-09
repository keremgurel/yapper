import { rgba } from "../../../shared/rgba";
import { type MiniProps, pick } from "./mini-props";
import { TextBar } from "./TextBar";

/** A small area chart climbing to the right, with a dot on its last point. */
export function LineMini({ accent, ink, variant }: MiniProps) {
  const points = Array.from({ length: 7 }, (_, i) => ({
    x: (i / 6) * 234,
    y: 96 - (i / 6) * 70 - pick(variant, i) * 26,
  }));
  const line = points
    .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const last = points[points.length - 1];
  const id = `cloud-line-${variant}`;
  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <TextBar width={90} ink={ink} strong />
        <TextBar width={44} ink={ink} />
      </div>
      <svg
        width={234}
        height={110}
        viewBox="0 0 234 110"
        style={{ marginTop: 18, overflow: "visible" }}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={accent} stopOpacity={0.32} />
            <stop offset="1" stopColor={accent} stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={`${line} L234 110 L0 110 Z`} fill={`url(#${id})`} />
        <path
          d={line}
          fill="none"
          stroke={accent}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx={last.x}
          cy={last.y}
          r={8}
          fill="#FFFFFF"
          stroke={accent}
          strokeWidth={5}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 18,
          right: 18,
          bottom: 56,
          height: 1,
          background: rgba(ink, 0.06),
        }}
      />
    </>
  );
}
