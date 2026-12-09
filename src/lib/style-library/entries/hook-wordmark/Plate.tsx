import type { ReactNode } from "react";

/** A frosted white plate behind the lockup, settling up into place. Draws nothing when off. */
export function Plate({
  on,
  progress,
  children,
}: {
  on: boolean;
  progress: number;
  children: ReactNode;
}) {
  if (!on)
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {children}
      </div>
    );
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "52px 76px 56px",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 44,
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(246,246,248,0.9) 100%)",
          boxShadow:
            "0 30px 80px rgba(0,0,0,0.28), 0 4px 14px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.9)",
          backdropFilter: "blur(24px)",
          opacity: progress,
          transform: `translateY(${((1 - progress) * 24).toFixed(2)}px) scale(${(0.94 + 0.06 * progress).toFixed(4)})`,
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
}
