import { HEAVY, pumpScale, pumpWeight } from "./pump-motion";

/** Black letters fill their slot to the edges, so the word gets a little extra room each side. */
const SIDE_ROOM_EM = 0.06;

/**
 * The stressed word. Its slot is held at the heavy width by an invisible
 * heavy copy, and the pumping copy is centred over it, so the line never
 * shifts as the weight changes.
 *
 * The weight is set on the variable axis for a smooth pump, with the
 * nearest hundred as the plain weight for a host that only has static
 * weights: there it steps instead of gliding, but still pumps.
 */
export function PumpedWord({
  text,
  time,
  color,
}: {
  text: string;
  time: number;
  color: string;
}) {
  const weight = pumpWeight(time);
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        margin: `0 ${SIDE_ROOM_EM}em`,
      }}
    >
      <span style={{ visibility: "hidden", fontWeight: HEAVY }}>{text}</span>
      <span
        style={{
          position: "absolute",
          left: "50%",
          top: 0,
          color,
          fontWeight: Math.round(weight / 100) * 100,
          fontVariationSettings: `"wght" ${weight.toFixed(1)}`,
          transform: `translateX(-50%) scale(${pumpScale(time).toFixed(4)})`,
          transformOrigin: "50% 60%",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    </span>
  );
}
