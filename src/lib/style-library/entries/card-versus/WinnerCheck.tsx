import { rgba } from "../../shared/rgba";

const SIZE = 84;

/** The check that pops on the winner's outer top corner. */
export function WinnerCheck({
  side,
  scale,
  rotateDeg,
  accent,
}: {
  side: "left" | "right";
  scale: number;
  rotateDeg: number;
  accent: string;
}) {
  if (scale <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: -SIZE / 2 + 6,
        [side === "left" ? "left" : "right"]: -SIZE / 2 + 18,
        width: SIZE,
        height: SIZE,
        borderRadius: "50%",
        background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0.35)} 0%, ${rgba("#FFFFFF", 0)} 55%), ${accent}`,
        boxShadow: `0 0 0 7px ${rgba("#0E0F12", 0.9)}, 0 12px 30px ${rgba("#000000", 0.45)}, 0 0 30px ${rgba(accent, 0.6)}`,
        transform: `scale(${scale.toFixed(4)}) rotate(${rotateDeg.toFixed(2)}deg)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={44} height={44} viewBox="0 0 24 24" fill="none">
        <path
          d="M4.5 12.5l4.8 4.8L19.5 7"
          stroke="#0B1A10"
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
