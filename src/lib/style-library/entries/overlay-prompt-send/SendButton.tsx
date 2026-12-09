import { rgba } from "../../shared/rgba";
import { SEND } from "./prompt-layout";

/**
 * The round send button in the accent colour. Faint while the box is
 * empty, full once there is a prompt, pressed in by the click, and its
 * arrow turns into a stop square once the prompt is sent.
 */
export function SendButton({
  accent,
  ready,
  press,
  sent,
}: {
  accent: string;
  ready: number;
  press: number;
  sent: number;
}) {
  return (
    <div
      style={{
        position: "relative",
        width: SEND,
        height: SEND,
        borderRadius: "50%",
        flex: "none",
        background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0.22)}, ${rgba("#FFFFFF", 0)} 60%), ${accent}`,
        opacity: 0.35 + 0.65 * ready,
        transform: `scale(${(1 - 0.1 * press).toFixed(4)})`,
        boxShadow: `inset 0 2px 0 ${rgba("#FFFFFF", 0.35)}, inset 0 ${-6 * press}px 14px ${rgba("#000000", 0.25 * press)}, 0 ${10 * (1 - press) + 2}px ${24 * (1 - press) + 6}px -6px ${rgba(accent, 0.7 * ready)}`,
      }}
    >
      <svg
        width={SEND}
        height={SEND}
        viewBox="0 0 96 96"
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          opacity: 1 - sent,
          transform: `translateY(${-14 * sent}px)`,
        }}
      >
        <path
          d="M48 68 L48 30 M32 45 L48 29 L64 45"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: SEND / 2 - 15,
          top: SEND / 2 - 15,
          width: 30,
          height: 30,
          borderRadius: 7,
          background: "#FFFFFF",
          opacity: sent,
          transform: `scale(${(0.5 + 0.5 * sent).toFixed(3)})`,
        }}
      />
    </div>
  );
}
