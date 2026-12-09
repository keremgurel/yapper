import { rgba } from "../../shared/rgba";
import { LEAN_DEG, lightMask } from "./light-mask";

/**
 * The light crossing the glass: a soft wide band with a bright core, leaning
 * like a reflection, and the plate's rim lit where the band touches it.
 * `x` is the middle of the band as a share of the plate's width.
 */
export function SheenBand({
  x,
  strength,
  width,
  height,
  radius,
}: {
  x: number;
  strength: number;
  width: number;
  height: number;
  radius: number;
}) {
  const band = 0.5;
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: "-30%",
          height: "160%",
          left: `${((x - band / 2) * 100).toFixed(2)}%`,
          width: `${band * 100}%`,
          transform: `skewX(${-LEAN_DEG}deg)`,
          background: `linear-gradient(90deg, ${rgba("#FFFFFF", 0)} 0%, ${rgba("#FFFFFF", 0.13)} 28%, ${rgba("#FFFFFF", 0.32)} 46%, ${rgba("#FFFFFF", 0.42)} 50%, ${rgba("#FFFFFF", 0.32)} 54%, ${rgba("#FFFFFF", 0.13)} 72%, ${rgba("#FFFFFF", 0)} 100%)`,
          mixBlendMode: "screen",
          opacity: 0.35 + 0.65 * strength,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          border: `2px solid ${rgba("#FFFFFF", 0.9)}`,
          opacity: strength,
          maskImage: lightMask(x, width, height, 0.16),
          WebkitMaskImage: lightMask(x, width, height, 0.16),
        }}
      />
    </>
  );
}
