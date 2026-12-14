import { interpolate } from "remotion";
import { LOOK } from "./look";

interface Props {
  text: string;
  /** Seconds since the label came on. */
  age: number;
  /** A hook is a big white card; a chapter label a smaller dark one. */
  kind: "hook" | "chapter";
}

/** A text hook or a chapter label near the top of the frame. */
export const TopLabel: React.FC<Props> = ({ text, age, kind }) => {
  const enter = interpolate(age, [0, 0.18], [0, 1], {
    extrapolateRight: "clamp",
  });
  const hook = kind === "hook";
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: hook ? 100 : 96,
        display: "flex",
        justifyContent: "center",
        opacity: enter,
        transform: `translateY(${(1 - enter) * 12}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 440,
          padding: hook ? "12px 20px" : "8px 16px",
          borderRadius: 12,
          textAlign: "center",
          fontFamily: LOOK.font,
          fontWeight: 800,
          fontSize: hook ? 34 : 26,
          lineHeight: 1.15,
          color: hook ? LOOK.ink : LOOK.paper,
          backgroundColor: hook ? LOOK.paper : "rgba(14,14,16,0.82)",
          whiteSpace: "pre",
        }}
      >
        {text}
      </div>
    </div>
  );
};
