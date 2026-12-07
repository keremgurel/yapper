import { HEAD, PH, PW } from "./plot-geometry";
import { FRESH_PX } from "./trace-path";

/**
 * Gradients, the left edge fade mask and the two glow blurs the line uses.
 * The blurs are the recipe's 5 and 16 px, halved with the plot.
 */
export function PlotDefs({
  ids,
  lineColor,
  headTone,
}: {
  ids: {
    area: string;
    mask: string;
    glowA: string;
    glowB: string;
    fresh: string;
    head: string;
  };
  lineColor: string;
  headTone: string;
}) {
  return (
    <defs>
      <linearGradient
        id={ids.area}
        x1="0"
        y1="0"
        x2="0"
        y2={PH}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor={lineColor} stopOpacity={0.28} />
        <stop offset="1" stopColor={lineColor} stopOpacity={0} />
      </linearGradient>
      <linearGradient
        id={`${ids.mask}-fade`}
        x1="0"
        y1="0"
        x2={PW}
        y2="0"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
        <stop offset="0.14" stopColor="#FFFFFF" stopOpacity={1} />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity={1} />
      </linearGradient>
      <mask
        id={ids.mask}
        maskUnits="userSpaceOnUse"
        x={-20}
        y={-200}
        width={PW + 40}
        height={PH + 260}
      >
        <rect
          x={-20}
          y={-200}
          width={PW + 40}
          height={PH + 260}
          fill={`url(#${ids.mask}-fade)`}
        />
      </mask>
      <filter id={ids.glowA} x="-10%" y="-40%" width="120%" height="180%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <filter id={ids.glowB} x="-10%" y="-50%" width="120%" height="200%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
      <radialGradient id={ids.head}>
        <stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
        <stop offset="0.25" stopColor={headTone} stopOpacity={0.8} />
        <stop offset="1" stopColor={headTone} stopOpacity={0} />
      </radialGradient>
      <linearGradient
        id={ids.fresh}
        x1={HEAD - FRESH_PX}
        y1="0"
        x2={HEAD}
        y2="0"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.95} />
      </linearGradient>
    </defs>
  );
}
