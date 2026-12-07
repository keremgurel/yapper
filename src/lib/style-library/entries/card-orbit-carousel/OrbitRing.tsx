import { FloorDial } from "./FloorDial";
import { OrbitCard } from "./OrbitCard";
import { PERSPECTIVE, RADIUS, TILT_DEG } from "./layout";
import { azimuth, depthOf, lightOf } from "./orbit-motion";
import type { OrbitCardText } from "./parse-cards";

/**
 * The 3D stage: a fixed camera looking slightly down at a ring of cards. The
 * ring's carrier is the only thing that turns; the front of the ring sits at
 * depth zero so the lit card is drawn at its own size and stays sharp.
 */
export function OrbitRing({
  cards,
  spinDeg,
  centerY,
  cardColor,
  highlightColor,
}: {
  cards: OrbitCardText[];
  spinDeg: number;
  centerY: number;
  cardColor: string;
  highlightColor: string;
}) {
  const count = cards.length;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        perspective: `${PERSPECTIVE}px`,
        perspectiveOrigin: `50% ${centerY - 40}px`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 540,
          top: centerY,
          width: 0,
          height: 0,
          transformStyle: "preserve-3d",
          transform: `translateZ(${-RADIUS}px) rotateX(${TILT_DEG}deg)`,
        }}
      >
        <FloorDial spinDeg={spinDeg} highlightColor={highlightColor} />
        <div
          style={{
            position: "absolute",
            transformStyle: "preserve-3d",
            transform: `rotateY(${(-spinDeg).toFixed(3)}deg)`,
          }}
        >
          {cards.map((card, i) => {
            const angle = azimuth(i, count, spinDeg);
            return (
              <OrbitCard
                key={i}
                index={i}
                count={count}
                title={card.title}
                light={lightOf(angle)}
                depth={depthOf(angle)}
                cardColor={cardColor}
                highlightColor={highlightColor}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
