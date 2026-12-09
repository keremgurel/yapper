import type { CSSProperties, ReactNode } from "react";
import { rgba } from "../../shared/rgba";

/**
 * The smoked glass plate: real backdrop blur over the take, a lighter top,
 * a hairline highlight, a thin accent light along the bottom edge and a deep
 * soft shadow. Sized by its own text.
 */
export function GlassPlate({
  radius,
  padding,
  accent,
  style,
  children,
}: {
  radius: number;
  padding: string;
  accent: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        padding,
        borderRadius: radius,
        overflow: "hidden",
        background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0.17)} 0%, ${rgba("#FFFFFF", 0.05)} 48%, ${rgba("#FFFFFF", 0.02)} 100%), ${rgba("#121317", 0.6)}`,
        backdropFilter: "blur(28px) saturate(1.5)",
        WebkitBackdropFilter: "blur(28px) saturate(1.5)",
        border: `1.5px solid ${rgba("#FFFFFF", 0.2)}`,
        boxShadow: [
          `inset 0 1.5px 0 ${rgba("#FFFFFF", 0.38)}`,
          `inset 0 -1px 0 ${rgba("#FFFFFF", 0.06)}`,
          `0 10px 26px ${rgba("#000000", 0.34)}`,
          `0 40px 90px -24px ${rgba("#000000", 0.62)}`,
        ].join(", "),
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "16%",
          right: "16%",
          bottom: 0,
          height: 2,
          background: `linear-gradient(90deg, ${rgba(accent, 0)}, ${rgba(accent, 0.9)}, ${rgba(accent, 0)})`,
        }}
      />
      {children}
    </div>
  );
}
