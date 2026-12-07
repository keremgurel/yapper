import { rgba } from "../../shared/rgba";
import { horizon } from "./relay-motion";

interface Props {
  f: number;
  top: number;
  color: string;
}

/** A thin line of light that opens out under the last word, once. */
export function HorizonLine({ f, top, color }: Props) {
  const { opacity, scaleX } = horizon(f);
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top,
        height: 2,
        opacity,
        transform: `scaleX(${scaleX.toFixed(4)})`,
        background: `linear-gradient(90deg, transparent, ${rgba(color, 0.75)} 50%, transparent)`,
        boxShadow: `0 0 18px ${rgba(color, 0.4)}`,
      }}
    />
  );
}
