import { useId } from "react";
import { AxisTicks } from "./AxisTicks";
import type { ChartModel } from "./chart-model";
import { Graticule } from "./Graticule";
import { HeadMarks, SpikeMark } from "./HeadMarks";
import type { LandingState, SpikeState, StreamState } from "./live-motion";
import { HEAD, MAX_OVER, PH, PW, PX, PY } from "./plot-geometry";
import { PlotDefs } from "./PlotDefs";
import { SpikeTag, ValueTag } from "./PlotTags";
import { mixHex } from "./tint";
import { tracePaths } from "./trace-path";
import { TraceLayers } from "./TraceLayers";
import { formatLike } from "./value-text";

export interface PlotColors {
  card: string;
  line: string;
  spike: string;
}

/** The scope: graticule, axis numbers, the live line, the head, the spike and the landing. */
export function Plot({
  chart,
  stream,
  spike,
  landing,
  colors,
  finalText,
}: {
  chart: ChartModel;
  stream: StreamState;
  spike: SpikeState;
  landing: LandingState;
  colors: PlotColors;
  finalText: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids = {
    area: `ll-area-${id}`,
    mask: `ll-mask-${id}`,
    glowA: `ll-glowA-${id}`,
    glowB: `ll-glowB-${id}`,
    fresh: `ll-fresh-${id}`,
    head: `ll-head-${id}`,
  };
  const paths = tracePaths(chart, stream.head, stream.range);
  const tone = mixHex(colors.line, colors.spike, spike.hot);
  const showSpike = spike.tagIn > 0 && paths.peak.visible;
  return (
    <div
      style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH }}
    >
      <svg
        width={PW}
        height={PH}
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
        aria-hidden
      >
        <PlotDefs ids={ids} lineColor={colors.line} headTone={tone} />
        <Graticule
          on={stream.on}
          broken={stream.broken}
          color={colors.line}
          spikeColor={colors.spike}
        />
        <TraceLayers
          paths={paths}
          ids={ids}
          core={mixHex(colors.line, "#FFFFFF", 0.7)}
          live={stream.live}
          lineColor={colors.line}
          spikeColor={colors.spike}
        />
        {showSpike ? (
          <SpikeMark
            x={paths.peak.x}
            y={paths.peak.y}
            tagIn={spike.tagIn}
            color={colors.spike}
            cardColor={colors.card}
          />
        ) : null}
        <HeadMarks
          headY={paths.headY}
          live={stream.live}
          tone={tone}
          glowId={ids.head}
          cardColor={colors.card}
          mark={landing.mark}
          ripple={landing.ripple}
          lineColor={colors.line}
        />
      </svg>
      <AxisTicks
        rangeStart={chart.rangeStart}
        rangeEnd={chart.rangeEnd}
        range={stream.range}
        rescale={stream.rescale}
        on={stream.on}
        prefix={chart.final?.prefix ?? ""}
      />
      {showSpike ? (
        <SpikeTag
          x={paths.peak.x}
          y={paths.peak.y}
          tagIn={spike.tagIn}
          value={formatLike(chart.valueAt(paths.peak.world), chart.final)}
          color={colors.spike}
        />
      ) : null}
      {landing.tag > 0 && finalText ? (
        <ValueTag
          x={HEAD}
          y={Math.max(-MAX_OVER, paths.headY)}
          tag={landing.tag}
          text={finalText}
          color={colors.line}
        />
      ) : null}
    </div>
  );
}
