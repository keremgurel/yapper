import { rgba } from "../../shared/rgba";

const INK = "#071318";

/**
 * The label that pops at the top left bracket: a small solid tag in the
 * accent colour with a dot, growing out of the bracket's corner.
 */
export function Tag({
  text,
  accent,
  scale,
  opacity,
}: {
  text: string;
  accent: string;
  scale: number;
  opacity: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: -4,
        bottom: "calc(100% + 30px)",
        transformOrigin: "0% 100%",
        transform: `scale(${scale.toFixed(4)})`,
        opacity,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "10px 24px 12px 20px",
        borderRadius: 14,
        background: accent,
        color: INK,
        fontSize: 42,
        fontWeight: 700,
        letterSpacing: "-0.015em",
        lineHeight: 1.1,
        whiteSpace: "nowrap",
        boxShadow: `0 10px 30px ${rgba("#000000", 0.35)}, 0 0 26px ${rgba(accent, 0.45)}`,
      }}
    >
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: 4,
          background: INK,
          flexShrink: 0,
        }}
      />
      {text}
    </div>
  );
}
