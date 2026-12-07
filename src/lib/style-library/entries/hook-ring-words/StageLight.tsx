import { rgba } from "../../shared/rgba";

interface Props {
  cy: number;
  flare: number;
  color: string;
}

/**
 * A local dark pool behind the rings so thin lines read on any take, and a
 * faint glow in the ring colour that brightens once as the last word lands.
 * Both fade out before the face.
 */
export function StageLight({ cy, flare, color }: Props) {
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: cy - 330,
          height: 600,
          background: `radial-gradient(ellipse 62% 50% at 50% 50%, ${rgba("#05070C", 0.55)} 0%, ${rgba("#05070C", 0.38)} 50%, ${rgba("#05070C", 0)} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          top: cy - 260,
          height: 480,
          opacity: 0.22 + flare * 0.3,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(color, 0.35)} 0%, ${rgba(color, 0)} 70%)`,
        }}
      />
    </>
  );
}
