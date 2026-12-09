/** The typing caret: a thin accent bar the height of the capitals, taking no width. */
export function Caret({ color, opacity }: { color: string; opacity: number }) {
  return (
    <span style={{ position: "relative", display: "inline-block", width: 0 }}>
      <span
        style={{
          position: "absolute",
          left: "0.05em",
          top: "-0.78em",
          width: "0.055em",
          height: "0.86em",
          borderRadius: "0.03em",
          background: color,
          opacity,
        }}
      />
    </span>
  );
}
