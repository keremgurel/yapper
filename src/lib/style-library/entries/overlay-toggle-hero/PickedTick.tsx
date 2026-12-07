"use client";

/**
 * The reward beside the picked word: a filled accent disc with a tick, the
 * same height as the word. It shrinks and loses its width together, so the
 * word slides back to the middle instead of leaving a gap.
 */
export function PickedTick({
  size,
  gap,
  scale,
  accent,
  tickColor,
}: {
  size: number;
  gap: number;
  scale: number;
  accent: string;
  tickColor: string;
}) {
  const room = Math.min(1, Math.max(0, scale));
  if (room <= 0.001) return null;
  return (
    <span
      style={{
        display: "inline-flex",
        flex: "none",
        width: (size + gap) * room,
        justifyContent: "flex-start",
        overflow: "visible",
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        aria-hidden
        style={{
          flex: "none",
          transform: `scale(${Math.max(0, scale).toFixed(3)})`,
          transformOrigin: "50% 50%",
        }}
      >
        <circle cx={20} cy={20} r={17} fill={accent} />
        <path
          d="M12.5 20.5 L17.8 25.6 L27.8 14.6"
          fill="none"
          stroke={tickColor}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
