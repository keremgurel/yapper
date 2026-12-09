import type { CSSProperties, ReactNode } from "react";
import type { Rect } from "./size";

/** A dark glass card with a hairline edge and a long soft shadow. */
export const GlassCard: React.FC<{
  rect: Rect;
  radius?: number;
  style?: CSSProperties;
  children: ReactNode;
}> = ({ rect, radius = 36, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: rect.x,
      top: rect.y,
      width: rect.w,
      height: rect.h,
      borderRadius: radius,
      background: "linear-gradient(180deg, #22253A, #12141E)",
      border: "1.5px solid rgba(255, 255, 255, 0.10)",
      boxShadow:
        "0 40px 90px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
      boxSizing: "border-box",
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);
