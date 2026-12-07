"use client";

import { useMemo, type ReactNode } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { useStyleClock } from "../../runtime/style-runtime";
import type { FunnelMergeContentSpecs } from "./content";
import { FunnelCurves } from "./FunnelCurves";
import { chipRow, MERGE, PANEL, sourcePath } from "./funnel-geometry";
import { chipPose, funnelFrame } from "./funnel-motion";
import { FunnelPanel } from "./FunnelPanel";
import { MergeCard } from "./MergeCard";
import type { FunnelMergeOptionSpecs } from "./options";
import { inkOn } from "./palette";
import { SourceChip } from "./SourceChip";
import { parseSources } from "./sources";

const EXIT_S = 0.25;
/** At the end everything moves up so the result card sits in the middle of the panel. */
const SHIFT = MERGE.y - PANEL.height / 2;
const SLOT_SCALE = 0.9;

const chipFont = (labels: string[], chipW: number) => {
  const longest = Math.max(1, ...labels.map((l) => Array.from(l).length));
  return Math.max(22, Math.min(36, (chipW - 44) / (longest * 0.58)));
};

/**
 * Two to four sources each draw a curve down into one point, slide along it
 * and are swallowed while packets glide the paths; the curves erase back and
 * the point opens into one result card. For "all of this added up to one
 * result" moments.
 */
export function FunnelMerge({
  options,
  content,
  placement,
}: StyleProps<FunnelMergeOptionSpecs, FunnelMergeContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const labels = useMemo(
    () => parseSources(content.sources),
    [content.sources],
  );
  const row = useMemo(() => chipRow(labels.length), [labels.length]);
  const paths = useMemo(() => row.xs.map(sourcePath), [row]);
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0 || labels.length === 0) return null;

  const motion = funnelFrame(time);
  const ink = inkOn(options.chip);
  const fontSize = chipFont(labels, row.chipW);

  const stage: ReactNode = (
    <FunnelPanel
      color={options.panel}
      accent={options.accent}
      shown={ramp(time, 0, 0.25)}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${(-motion.pan * SHIFT).toFixed(2)}px)`,
        }}
      >
        <FunnelCurves
          paths={paths}
          time={time}
          erase={motion.erase}
          accent={options.accent}
        />
        {paths.map((p, i) => {
          const pose = chipPose(time, i, p.f0, motion.conv);
          if (pose.opacity <= 0.001) return null;
          return (
            <SourceChip
              key={i}
              label={labels[i]}
              at={p.pointAt(p.len * pose.frac)}
              pose={pose}
              width={row.chipW}
              fontSize={fontSize}
              surface={options.chip}
              ink={ink}
            />
          );
        })}
        <MergeCard
          motion={motion}
          result={content.result}
          label={content.label}
          surface={options.chip}
          accent={options.accent}
          ink={ink}
        />
      </div>
    </FunnelPanel>
  );

  if (placement === "slot") {
    return (
      <div
        style={{
          position: "relative",
          flex: "none",
          width: PANEL.width,
          height: PANEL.height,
          transform: `scale(${SLOT_SCALE})`,
          opacity: fade,
        }}
      >
        {stage}
      </div>
    );
  }
  return (
    <DesignFrame style={{ opacity: fade }}>
      <div
        style={{
          position: "absolute",
          left: (1080 - PANEL.width) / 2,
          top: options.centerY - PANEL.height / 2,
          width: PANEL.width,
          height: PANEL.height,
        }}
      >
        {stage}
      </div>
    </DesignFrame>
  );
}
