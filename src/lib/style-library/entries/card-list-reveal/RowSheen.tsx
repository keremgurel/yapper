"use client";

const WIDTH = 0.18;

/**
 * One sweep of light across the highlighted row, clipped by its rounded
 * corners. A soft-light band at 18 degrees, as the recipe's sheen.
 */
export function RowSheen({ progress }: { progress: number }) {
  if (progress <= 0 || progress >= 1) return null;
  const p = -WIDTH + (1 + 2 * WIDTH) * progress;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        mixBlendMode: "soft-light",
        background: `linear-gradient(108deg, transparent ${(p - WIDTH) * 100}%, rgba(255,255,255,0.6) ${p * 100}%, transparent ${(p + WIDTH) * 100}%)`,
      }}
    />
  );
}
