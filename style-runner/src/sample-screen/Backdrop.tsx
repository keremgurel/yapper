import { AbsoluteFill } from "remotion";
import { drift } from "./motion";

/**
 * A dark stage lit from above in blue, with a warm light low on the other
 * side, so the cards float in light instead of sitting on a flat page.
 */
export const Backdrop: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#07080D" }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(60% 50% at ${50 + drift(t, 0, 4)}% 0%, rgba(96, 112, 255, 0.55), rgba(96, 112, 255, 0) 70%)`,
      }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(45% 40% at ${88 + drift(t, 2, 3)}% 100%, rgba(255, 128, 84, 0.28), rgba(255, 128, 84, 0) 70%)`,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
      }}
    />
  </AbsoluteFill>
);
