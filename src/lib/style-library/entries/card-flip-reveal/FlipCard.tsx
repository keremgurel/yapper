import type { CSSProperties, ReactNode } from "react";
import { CardBack } from "./CardBack";
import { CardFront } from "./CardFront";
import { isLight } from "./contrast";
import { FaceLightLayer } from "./FaceLightLayer";
import type { FlipPose } from "./flip-motion";
import type { FlipCardText } from "./parse-cards";

const RADIUS = 30;

function Face({
  style,
  children,
}: {
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: RADIUS,
        overflow: "hidden",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * One card turning on its upright axis: the label on the front, the result
 * on the back, a soft contact shadow under it that narrows as it turns.
 */
export function FlipCard({
  card,
  index,
  pose,
  left,
  top,
  width,
  height,
  cardColor,
  backColor,
  resultColor,
}: {
  card: FlipCardText;
  index: number;
  pose: FlipPose;
  left: number;
  top: number;
  width: number;
  height: number;
  cardColor: string;
  backColor: string;
  resultColor: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: top + pose.risePx,
        width,
        height,
        opacity: pose.enter,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "8%",
          right: "8%",
          bottom: -22,
          height: 40,
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.5), rgba(0,0,0,0) 70%)",
          transform: `scaleX(${pose.shadowScale.toFixed(3)})`,
        }}
      />
      <div style={{ position: "absolute", inset: 0, perspective: 1600 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transform: `translateZ(${pose.liftPx.toFixed(2)}px) rotateY(${pose.angle.toFixed(3)}deg)`,
          }}
        >
          <Face style={{ boxShadow: "0 18px 40px rgba(0,0,0,0.28)" }}>
            <CardFront
              index={index}
              label={card.label}
              width={width}
              color={cardColor}
            />
            <FaceLightLayer angle={pose.angle} dark={!isLight(cardColor)} />
          </Face>
          <Face
            style={{
              transform: "rotateY(180deg)",
              boxShadow: "0 18px 40px rgba(0,0,0,0.22)",
            }}
          >
            <CardBack
              label={card.label}
              result={card.result}
              width={width}
              color={backColor}
              resultColor={resultColor}
              numberScale={pose.numberScale}
              labelIn={pose.label}
            />
            <FaceLightLayer
              angle={180 - pose.angle}
              dark={!isLight(backColor)}
            />
          </Face>
        </div>
      </div>
    </div>
  );
}
