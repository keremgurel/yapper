import { LOOK } from "./look";

interface Props {
  before: boolean;
  /** A short note beside the badge, such as a playback rate. */
  note?: string;
}

/** Before or After, top left, so a card reads at a glance. */
export const PhaseBadge: React.FC<Props> = ({ before, note }) => (
  <div
    style={{
      position: "absolute",
      left: 28,
      top: 28,
      display: "flex",
      gap: 8,
      fontFamily: LOOK.font,
      fontWeight: 700,
      fontSize: 22,
    }}
  >
    <span
      style={{
        padding: "6px 14px",
        borderRadius: 999,
        color: before ? LOOK.paper : LOOK.ink,
        backgroundColor: before ? "rgba(20,20,22,0.72)" : LOOK.orange,
      }}
    >
      {before ? "Before" : "After"}
    </span>
    {note && (
      <span
        style={{
          padding: "6px 12px",
          borderRadius: 999,
          color: LOOK.paper,
          backgroundColor: "rgba(20,20,22,0.72)",
        }}
      >
        {note}
      </span>
    )}
  </div>
);
