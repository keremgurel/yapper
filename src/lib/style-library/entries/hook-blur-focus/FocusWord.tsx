import type { WordFocus } from "./focus-motion";

/**
 * One word of the hook, drawn at its rack focus state. `dx`/`dy` is where it
 * starts its travel from. The blur is in screen pixels.
 */
export function FocusWord({
  word,
  focus,
  dx,
  dy,
  color,
}: {
  word: string;
  focus: WordFocus;
  dx: number;
  dy: number;
  color: string;
}) {
  const { scale, travel, blur, opacity } = focus;
  // The filter runs before the scale, so divide to keep the blur in screen pixels.
  const localBlur = blur / scale;
  return (
    <span
      style={{
        display: "inline-block",
        color,
        opacity,
        transform: `translate(${(dx * travel).toFixed(2)}px, ${(dy * travel).toFixed(2)}px) scale(${scale.toFixed(4)})`,
        filter:
          localBlur > 0.05 ? `blur(${localBlur.toFixed(2)}px)` : undefined,
        willChange: "transform, filter",
      }}
    >
      {word}
    </span>
  );
}
