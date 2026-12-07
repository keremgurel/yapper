import type { TracePaths } from "./trace-path";

/**
 * The line as the recipe draws it: a soft area under it, two glow passes, a
 * pale core, the brightest fresh stretch behind the head, and the spike over
 * all of it in the spike colour. Ids come from the plot's `<defs>`.
 */
export function TraceLayers({
  paths,
  ids,
  core,
  live,
  lineColor,
  spikeColor,
}: {
  paths: TracePaths;
  ids: {
    area: string;
    mask: string;
    glowA: string;
    glowB: string;
    fresh: string;
  };
  core: string;
  live: number;
  lineColor: string;
  spikeColor: string;
}) {
  return (
    <g mask={`url(#${ids.mask})`}>
      <path d={paths.area} fill={`url(#${ids.area})`} />
      <path
        d={paths.line}
        fill="none"
        stroke={lineColor}
        strokeWidth={8}
        opacity={0.5}
        filter={`url(#${ids.glowB})`}
      />
      <path
        d={paths.line}
        fill="none"
        stroke={lineColor}
        strokeWidth={4}
        opacity={0.75}
        filter={`url(#${ids.glowA})`}
      />
      <path
        d={paths.line}
        fill="none"
        stroke={core}
        strokeWidth={3.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={paths.fresh}
        fill="none"
        stroke={`url(#${ids.fresh})`}
        strokeWidth={4}
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity={0.4 + 0.6 * live}
      />
      {paths.spike ? (
        <>
          <path
            d={paths.spike}
            fill="none"
            stroke={spikeColor}
            strokeWidth={11}
            opacity={0.55}
            filter={`url(#${ids.glowB})`}
          />
          <path
            d={paths.spike}
            fill="none"
            stroke={spikeColor}
            strokeWidth={4.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </>
      ) : null}
    </g>
  );
}
