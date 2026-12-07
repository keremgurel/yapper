import { CardFace } from "./CardFace";
import { CARD_H, CARD_W, PUSH_PX, RADIUS } from "./layout";

/**
 * One card placed on the ring: turned to its own bearing and pushed out by
 * the radius, so it faces outward and only ever turns around the upright
 * axis. The lit card slides out along its normal, never by turning.
 */
export function OrbitCard({
  index,
  count,
  title,
  light,
  depth,
  cardColor,
  highlightColor,
}: {
  index: number;
  count: number;
  title: string;
  light: number;
  depth: number;
  cardColor: string;
  highlightColor: string;
}) {
  const face = { index, title, light, depth, cardColor, highlightColor };
  return (
    <div
      style={{
        position: "absolute",
        left: -CARD_W / 2,
        top: -CARD_H / 2,
        width: CARD_W,
        height: CARD_H,
        transformStyle: "preserve-3d",
        transform: `rotateY(${((index * 360) / count).toFixed(3)}deg) translateZ(${(RADIUS + PUSH_PX * light).toFixed(2)}px)`,
      }}
    >
      <CardFace {...face} />
      <CardFace {...face} style={{ transform: "rotateY(180deg)" }} />
    </div>
  );
}
