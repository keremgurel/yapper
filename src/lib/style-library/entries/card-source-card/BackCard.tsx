import { CARD_PAD, CARD_RADIUS, PAPER, paperShadow } from "./paper";
import type { CardPose } from "./source-motion";

/** Where the second card rests: up, to the right and turned a little. */
const REST = { x: 24, y: -42, rotateDeg: 3, scale: 0.97 };

/**
 * A second source peeking out behind the first: the same size in a deeper
 * paper tone, with a badge and grey bars where its text would be, so it
 * reads as another article without competing.
 */
export function BackCard({ pose }: { pose: CardPose }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 100%",
        opacity: pose.opacity,
        transform: [
          `translate(${REST.x}px, ${REST.y + pose.rise}px)`,
          `rotateX(${pose.tiltXDeg.toFixed(3)}deg)`,
          `rotate(${(REST.rotateDeg + pose.tiltZDeg).toFixed(3)}deg)`,
          `scale(${(REST.scale * pose.scale).toFixed(4)})`,
        ].join(" "),
        filter: pose.blur > 0.3 ? `blur(${pose.blur.toFixed(2)}px)` : undefined,
        borderRadius: CARD_RADIUS,
        background: `linear-gradient(180deg, ${PAPER.back}, #DFDBD2)`,
        boxShadow: paperShadow(0.3),
        padding: `${CARD_PAD.top}px ${CARD_PAD.x}px`,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            background: PAPER.bar,
          }}
        />
        <div
          style={{
            width: 300,
            height: 22,
            borderRadius: 11,
            background: PAPER.bar,
          }}
        />
      </div>
    </div>
  );
}
