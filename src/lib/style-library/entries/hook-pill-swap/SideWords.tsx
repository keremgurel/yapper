import { interStack } from "../../shared/ink";
import { UNIT } from "./pill-layout";
import { SIDE_TRACKING } from "./use-line-widths";

/** The fixed words either side of the pill. They never shrink, so a wider pill pushes them out instead of squeezing them. */
export function SideWords({
  text,
  scale,
  color,
}: {
  text: string;
  scale: number;
  color: string;
}) {
  if (!text) return null;
  return (
    <div
      style={{
        flex: "none",
        whiteSpace: "nowrap",
        fontFamily: interStack,
        fontWeight: 800,
        fontSize: UNIT.sideSize * scale,
        lineHeight: 1,
        letterSpacing: SIDE_TRACKING * scale,
        color,
        textShadow: "0 2px 20px rgba(0,0,0,0.45)",
      }}
    >
      {text}
    </div>
  );
}
