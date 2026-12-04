import { rgba } from "../../shared/rgba";
import { PILL_WIDTH } from "./pill-layout";

interface Props {
  glow: number;
  warm: string;
  highlight: string;
  left: number;
  top: number;
  height: number;
  opacity: number;
}

/**
 * The warm light behind the pill and its reflection below it. Both sit under
 * the glass so its backdrop blur spreads them, and both go out with the glow,
 * leaving a little warmth behind the light, as in the recipe.
 */
export function AmbientGlow({
  glow: g,
  warm,
  highlight,
  left,
  top,
  height,
  opacity,
}: Props) {
  const sunX = left + PILL_WIDTH * 0.8;
  const sunY = top + height / 2;
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <div
        style={{
          position: "absolute",
          left: sunX - 340,
          top: sunY - 230,
          width: 680,
          height: 460,
          borderRadius: "50%",
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(highlight, 0.15 + 0.6 * g)} 0%, ${rgba(highlight, 0.1 + 0.42 * g)} 18%, ${rgba(warm, 0.06 + 0.26 * g)} 40%, ${rgba(warm, 0.02 + 0.08 * g)} 62%, ${rgba(warm, 0)} 80%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: left + PILL_WIDTH * 0.35,
          width: PILL_WIDTH * 0.7,
          top: top + height * 0.9,
          height: 160,
          background: `radial-gradient(ellipse 50% 40% at 60% 20%, ${rgba(warm, 0.22 * g)} 0%, ${rgba(warm, 0)} 72%)`,
        }}
      />
    </div>
  );
}
