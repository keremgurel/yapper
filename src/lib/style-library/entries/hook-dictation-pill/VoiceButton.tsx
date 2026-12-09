import { rgba } from "../../shared/rgba";
import { barHeight } from "./dictation-motion";
import { mixHex } from "../../shared/mix-hex";
import { SAND } from "./palette";
import { BUTTON, BUTTON_GAP } from "./pill-layout";

/** Five bars, tall on the left and short on the right: the dictation icon. */
const BARS = [27, 15, 22, 12, 18];

/** The round voice button: filled with the glow while it waits, a neutral outline once the line is in. */
export function VoiceButton({
  glow: g,
  warm,
  time,
}: {
  glow: number;
  warm: string;
  time: number;
}) {
  return (
    <div
      style={{
        position: "relative",
        marginLeft: BUTTON_GAP,
        width: BUTTON,
        height: BUTTON,
        borderRadius: BUTTON / 2,
        flex: "none",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 5.5,
        background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0.35 * g)}, ${rgba("#FFFFFF", 0)}), ${rgba(warm, 0.92 * g)}`,
        border: `1.5px solid ${g > 0.5 ? rgba("#FFFFFF", 0.5) : rgba(SAND.ink, 0.16 + 0.1 * (1 - g))}`,
        boxShadow: `inset 0 1.5px 0 ${rgba("#FFFFFF", 0.5)}, 0 ${6 * g}px ${18 * g}px -6px ${rgba(warm, 0.8 * g)}`,
      }}
    >
      {BARS.map((base, i) => (
        <div
          key={i}
          style={{
            width: 4.6,
            borderRadius: 3,
            height: barHeight(base, i, time),
            background: mixHex(SAND.ink2, SAND.buttonFace, g),
          }}
        />
      ))}
    </div>
  );
}
