import { rgba } from "../../shared/rgba";
import { LINE_Y } from "./panel-geometry";

const TICK_EVERY = 42;

/**
 * The line in card pixels: a faint ruled track for the whole span, and the
 * accent line drawn on it up to `head`, with a bright tip while it moves.
 * `toCard` turns a place along the timeline into a card x.
 */
export function Track({
  from,
  to,
  head,
  tip,
  toCard,
  accent,
}: {
  from: number;
  to: number;
  head: number;
  tip: number;
  toCard: (x: number) => number;
  accent: string;
}) {
  const left = toCard(from);
  const ticks = Math.floor((to - from) / TICK_EVERY);
  const drawnFrom = toCard(from);
  const drawnTo = toCard(head);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left,
          width: toCard(to) - left,
          top: LINE_Y - 2,
          height: 4,
          borderRadius: 2,
          background: rgba("#FFFFFF", 0.13),
        }}
      />
      {Array.from({ length: ticks }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: left + (i + 0.5) * TICK_EVERY - 1,
            top: LINE_Y + 12,
            width: 2,
            height: 10,
            borderRadius: 1,
            background: rgba("#FFFFFF", 0.14),
          }}
        />
      ))}
      {drawnTo > drawnFrom ? (
        <div
          style={{
            position: "absolute",
            left: drawnFrom,
            width: drawnTo - drawnFrom,
            top: LINE_Y - 3,
            height: 6,
            borderRadius: 3,
            background: `linear-gradient(90deg, ${rgba(accent, 0)} 0%, ${rgba(accent, 0.5)} 35%, ${accent} 100%)`,
            boxShadow: `0 0 16px ${rgba(accent, 0.45)}`,
          }}
        />
      ) : null}
      {tip > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: drawnTo - 9,
            top: LINE_Y - 9,
            width: 18,
            height: 18,
            borderRadius: "50%",
            opacity: tip,
            background: "#FFFFFF",
            boxShadow: `0 0 18px ${rgba(accent, 0.95)}, 0 0 40px ${rgba(accent, 0.6)}`,
          }}
        />
      ) : null}
    </>
  );
}
