import { interStack } from "../../shared/ink";

/**
 * The Before or After pill in the corner of its own picture. The before pill
 * is light with dark text and a grey dot, the after pill dark with white text
 * and a lit dot, as in the recipe.
 */
export function VersionTag({
  label,
  side,
  lit,
}: {
  label: string;
  side: "left" | "right";
  lit: boolean;
}) {
  if (!label) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 22,
        [side]: 22,
        height: 54,
        padding: "0 24px 0 20px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        borderRadius: 27,
        background: lit ? "#16171C" : "rgba(255,255,255,0.9)",
        border: lit
          ? "1px solid rgba(255,255,255,0.08)"
          : "1px solid rgba(20,22,28,0.14)",
        boxShadow: `inset 0 1px 0 rgba(255,255,255,${lit ? 0.12 : 0.9}), 0 6px 18px rgba(16,18,26,${lit ? 0.32 : 0.16})`,
        fontFamily: interStack,
        fontSize: 28,
        fontWeight: 600,
        letterSpacing: "-0.01em",
        color: lit ? "#FFFFFF" : "#2B2D33",
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 11,
          height: 11,
          borderRadius: 6,
          background: lit ? "#8F96F0" : "#9A9CA3",
          boxShadow: lit ? "0 0 0 4px rgba(143,150,240,0.24)" : "none",
        }}
      />
      {label}
    </div>
  );
}
