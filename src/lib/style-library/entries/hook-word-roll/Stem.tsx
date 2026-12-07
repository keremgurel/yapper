import type { CSSProperties } from "react";
import { rollType } from "./type";

/** The fixed start of the sentence. It never moves. */
export function Stem({
  text,
  size,
  color,
  style,
}: {
  text: string;
  size: number;
  color: string;
  style?: CSSProperties;
}) {
  return (
    <div style={{ ...rollType(size), color, flex: "none", ...style }}>
      {text}
    </div>
  );
}
