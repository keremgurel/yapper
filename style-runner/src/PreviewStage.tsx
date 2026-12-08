import { AbsoluteFill } from "remotion";

// A type, not an interface: Remotion needs props assignable to a plain record.
export type PreviewStageProps = {
  previewId: string;
  posterS: number;
  /** The light's colour as "r, g, b". */
  light: string;
};

/** Near black, the surface every gallery loop is staged on. */
export const STAGE_BASE = "#0c0c0e";

/**
 * The backdrop a gallery loop plays on: a near-black base lit from above the
 * top edge by one soft coloured light, a paler one from the bottom corner,
 * and a little grain so the falloff doesn't band. The block sits in the
 * darker middle, so a hook's own shade behind its words blends in instead of
 * cutting a hole in the light.
 */
export const PreviewStage: React.FC<PreviewStageProps> = ({ light }) => (
  <AbsoluteFill style={{ backgroundColor: STAGE_BASE }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 85% 70% at 50% -12%, rgba(${light}, 0.42), rgba(${light}, 0.14) 42%, transparent 74%)`,
      }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 45% at 100% 108%, rgba(${light}, 0.16), transparent 70%)`,
      }}
    />
    <svg
      width="100%"
      height="100%"
      style={{
        position: "absolute",
        inset: 0,
        mixBlendMode: "soft-light",
        opacity: 0.12,
      }}
    >
      <filter id="grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.9"
          numOctaves={2}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);
