import { rgba } from "../../shared/rgba";
import { mixHex } from "./mix-hex";

const R = 2300;

/**
 * The curve of a planet low in the frame: a thin bright rim, a glow of the
 * accent rising off it, and a body a shade darker than the sky so the cards
 * read as flying over it.
 */
export function Horizon({
  top,
  light,
  accent,
  background,
}: {
  top: number;
  light: number;
  accent: string;
  background: string;
}) {
  const rim = mixHex(accent, "#FFFFFF", 0.62);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 540 - 900,
          width: 1800,
          top: top - 420,
          height: 700,
          opacity: light,
          background: `radial-gradient(ellipse 50% 50% at 50% 60%, ${rgba(accent, 0.3)} 0%, ${rgba(accent, 0.1)} 45%, ${rgba(accent, 0)} 75%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 540 - R,
          top,
          width: R * 2,
          height: R * 2,
          borderRadius: "50%",
          background: `radial-gradient(ellipse 30% 6% at 50% 0%, ${rgba(accent, 0.22 * light)} 0%, ${rgba(accent, 0)} 100%), ${mixHex(background, "#000000", 0.45)}`,
          boxShadow: [
            `0 0 0 ${(3 * light).toFixed(2)}px ${rgba(rim, 0.95 * light)}`,
            `0 -6px 26px ${rgba(rim, 0.6 * light)}`,
            `0 -20px 90px ${rgba(accent, 0.55 * light)}`,
          ].join(", "),
        }}
      />
    </>
  );
}
