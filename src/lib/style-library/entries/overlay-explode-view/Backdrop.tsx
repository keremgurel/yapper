import { rgba } from "../../shared/rgba";
import type { ScenePalette } from "./palette";

/** The opaque fill that covers the take, with a soft pool of accent light where the phone sits. */
export function Backdrop({ palette }: { palette: ScenePalette }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: [
          `radial-gradient(ellipse 70% 38% at 46% 54%, ${rgba(palette.accent, 0.2)} 0%, ${rgba(palette.accent, 0)} 70%)`,
          `radial-gradient(ellipse 120% 70% at 50% 40%, ${rgba("#FFFFFF", 0.05)} 0%, ${rgba("#FFFFFF", 0)} 60%)`,
          palette.background,
        ].join(", "),
      }}
    />
  );
}
