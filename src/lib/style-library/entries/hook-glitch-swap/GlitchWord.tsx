import type { CSSProperties } from "react";
import type { GlitchFrame } from "./glitch-motion";

const RED = "rgba(255,52,96,0.9)";
const CYAN = "rgba(40,224,255,0.9)";

const layer: CSSProperties = {
  position: "absolute",
  left: 0,
  top: 0,
  width: "100%",
  textAlign: "center",
  whiteSpace: "nowrap",
};

/**
 * One glitch frame of the swapping word: a red and a cyan copy pushed apart
 * behind it, and the word itself cut into bands shifted sideways.
 */
export function GlitchWord({
  text,
  frame,
  color,
  height,
}: {
  text: string;
  frame: GlitchFrame;
  color: string;
  height: number;
}) {
  return (
    <div
      style={{
        position: "relative",
        height,
        transform: `translateX(${frame.jolt.toFixed(3)}em)`,
      }}
    >
      <div
        style={{
          ...layer,
          color: RED,
          transform: `translateX(${(-frame.split).toFixed(3)}em)`,
          mixBlendMode: "screen",
        }}
      >
        {text}
      </div>
      <div
        style={{
          ...layer,
          color: CYAN,
          transform: `translateX(${frame.split.toFixed(3)}em)`,
          mixBlendMode: "screen",
        }}
      >
        {text}
      </div>
      {frame.slices.map((slice, i) => (
        <div
          key={i}
          style={{
            ...layer,
            color,
            clipPath: `inset(${(slice.top * 100).toFixed(1)}% -20% ${((1 - slice.bottom) * 100).toFixed(1)}% -20%)`,
            transform: `translateX(${slice.dx.toFixed(3)}em)`,
          }}
        >
          {text}
        </div>
      ))}
    </div>
  );
}
