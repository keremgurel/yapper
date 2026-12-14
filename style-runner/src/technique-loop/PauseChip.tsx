import { LOOK } from "./look";

/** Where the caption sits, a pause shows as its length while it runs. */
export const PauseChip: React.FC<{ seconds: number }> = ({ seconds }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: "63%",
      display: "flex",
      justifyContent: "center",
    }}
  >
    <span
      style={{
        padding: "6px 16px",
        borderRadius: 999,
        fontFamily: LOOK.font,
        fontWeight: 700,
        fontSize: 26,
        color: LOOK.paper,
        backgroundColor: "rgba(14,14,16,0.72)",
        letterSpacing: 1,
      }}
    >
      {`pause ${seconds.toFixed(1)} s`}
    </span>
  </div>
);
