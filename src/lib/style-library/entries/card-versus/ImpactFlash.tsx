import { rgba } from "../../shared/rgba";

/** The ring spreads sideways, along the line the cards came in on. */
const RING_FLAT = 0.42;

/**
 * The shock where the cards meet: a round white flash, a short horizontal
 * streak along the seam and a thin flattened ring spreading out sideways. Never the whole frame.
 */
export function ImpactFlash({
  centerY,
  flash,
  ring,
}: {
  centerY: number;
  flash: number;
  ring: { diameter: number; opacity: number } | null;
}) {
  return (
    <>
      {flash > 0.01 ? (
        <>
          <div
            style={{
              position: "absolute",
              left: 540 - 460,
              top: centerY - 260,
              width: 920,
              height: 520,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${rgba("#FFFFFF", 0.9 * flash)} 0%, ${rgba("#FFFFFF", 0.35 * flash)} 30%, ${rgba("#FFFFFF", 0)} 68%)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 540 - 6,
              top: centerY - 260,
              width: 12,
              height: 520,
              borderRadius: 6,
              opacity: flash,
              background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0)}, #FFFFFF 50%, ${rgba("#FFFFFF", 0)})`,
              boxShadow: `0 0 30px ${rgba("#FFFFFF", 0.9)}`,
            }}
          />
        </>
      ) : null}
      {ring ? (
        <div
          style={{
            position: "absolute",
            left: 540 - ring.diameter / 2,
            top: centerY - (ring.diameter * RING_FLAT) / 2,
            width: ring.diameter,
            height: ring.diameter * RING_FLAT,
            borderRadius: "50%",
            border: `4px solid ${rgba("#FFFFFF", ring.opacity)}`,
            boxShadow: `0 0 24px ${rgba("#FFFFFF", 0.5 * ring.opacity)}, inset 0 0 24px ${rgba("#FFFFFF", 0.3 * ring.opacity)}`,
          }}
        />
      ) : null}
    </>
  );
}
