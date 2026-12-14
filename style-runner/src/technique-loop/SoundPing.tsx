import { interpolate } from "remotion";
import { LOOK } from "./look";

/** A ring and a small pop chip where a sound lands, for half a second. */
export const SoundPing: React.FC<{ age: number }> = ({ age }) => {
  if (age < 0 || age > 0.5) return null;
  const grow = interpolate(age, [0, 0.5], [0.4, 1.4]);
  const fade = interpolate(age, [0, 0.5], [1, 0]);
  return (
    <div
      style={{
        position: "absolute",
        right: 40,
        top: 30,
        width: 64,
        height: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `4px solid ${LOOK.accent}`,
          transform: `scale(${grow})`,
          opacity: fade,
        }}
      />
      <span
        style={{
          fontFamily: LOOK.font,
          fontWeight: 800,
          fontSize: 18,
          color: LOOK.ink,
          backgroundColor: LOOK.accent,
          borderRadius: 999,
          padding: "3px 9px",
          opacity: Math.min(1, fade * 2),
        }}
      >
        pop
      </span>
    </div>
  );
};
