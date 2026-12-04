"use client";

import { useId } from "react";
import { STROKE_HEIGHT, STROKE_LEN, strokePath } from "./marker-stroke";

const PATH = strokePath();

/**
 * The marker under the marked words, drawn left to right by a clip that
 * grows with `progress`. Sized in ems so it follows the type: 1.3 times the
 * recipe's thickness, its centre where the recipe put it under the words, starts 0.1em before them and runs a little past the end.
 * The dry-brush filter roughens the edge and opens small gaps along the
 * stroke, both from fixed seeds so every render matches.
 */
export function MarkerStroke({
  progress,
  color,
}: {
  progress: number;
  color: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const revealId = `marker-reveal-${uid}`;
  const dryId = `marker-dry-${uid}`;
  if (progress <= 0) return null;
  return (
    <svg
      viewBox={`0 0 ${STROKE_LEN} ${STROKE_HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden
      style={{
        position: "absolute",
        left: "-0.1em",
        bottom: "-0.247em",
        width: "calc(100% + 0.32em)",
        height: "0.485em",
        overflow: "visible",
        zIndex: -1,
      }}
    >
      <defs>
        <clipPath id={revealId}>
          <rect
            x={-2}
            y={-20}
            width={progress * (STROKE_LEN + 6)}
            height={STROKE_HEIGHT + 40}
          />
        </clipPath>
        <filter
          id={dryId}
          x="-5%"
          y="-40%"
          width="110%"
          height="180%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.09 0.5"
            numOctaves={2}
            seed={7}
            result="warp"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="warp"
            scale={1.8}
            xChannelSelector="R"
            yChannelSelector="G"
            result="rough"
          />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.035 0.9"
            numOctaves={2}
            seed={19}
            result="grain"
          />
          <feColorMatrix
            in="grain"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 12.6"
            result="holes"
          />
          <feComposite in="rough" in2="holes" operator="in" />
        </filter>
      </defs>
      <g clipPath={`url(#${revealId})`}>
        <path
          d={PATH}
          fill={color}
          fillOpacity={0.94}
          filter={`url(#${dryId})`}
        />
      </g>
    </svg>
  );
}
