import { interStack } from "../../shared/ink";
import { TAG_RISE_PX } from "./mark-motion";

export const TAG_SIZE = 42;

/** The small line under the name, rising in once the name is typed. */
export function Tagline({
  text,
  progress,
  color,
  shadow,
}: {
  text: string;
  progress: number;
  color: string;
  shadow: string | undefined;
}) {
  return (
    <div
      style={{
        marginTop: TAG_SIZE * 0.5,
        opacity: progress,
        transform: `translateY(${((1 - progress) * TAG_RISE_PX).toFixed(2)}px)`,
        fontFamily: interStack,
        fontWeight: 500,
        fontSize: TAG_SIZE,
        lineHeight: 1.2,
        letterSpacing: "0.005em",
        color,
        textShadow: shadow,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
}
