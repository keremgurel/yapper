import { rgba } from "../../shared/rgba";

const SIZE = 140;

/**
 * The vs badge punched in where the cards meet: a white disc cut out of the
 * cards by a dark ring, so it reads as sitting on top of both.
 */
export function VsBadge({
  centerY,
  scale,
  rotateDeg,
  opacity,
}: {
  centerY: number;
  scale: number;
  rotateDeg: number;
  opacity: number;
}) {
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - SIZE / 2,
        top: centerY - SIZE / 2,
        width: SIZE,
        height: SIZE,
        borderRadius: "50%",
        opacity,
        transform: `scale(${scale.toFixed(4)}) rotate(${rotateDeg.toFixed(2)}deg)`,
        background: `linear-gradient(180deg, #FFFFFF 0%, #E9EAEE 100%)`,
        boxShadow: `0 0 0 10px ${rgba("#0E0F12", 0.92)}, 0 22px 50px ${rgba("#000000", 0.55)}, inset 0 -6px 14px ${rgba("#000000", 0.08)}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 66,
        fontWeight: 900,
        letterSpacing: "-0.05em",
        lineHeight: 1,
        color: "#0E0F12",
        paddingBottom: 8,
        boxSizing: "border-box",
      }}
    >
      vs
    </div>
  );
}
