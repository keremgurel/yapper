"use client";

import { useMemo, type ReactNode } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import type { HubMapContentSpecs } from "./content";
import { FlipCard } from "./FlipCard";
import { hubLayout, PANEL } from "./hub-geometry";
import { hubFrame, pipePulse } from "./hub-motion";
import { HubPanel } from "./HubPanel";
import { NodeTile } from "./NodeTile";
import { parseNodes } from "./nodes";
import type { HubMapOptionSpecs } from "./options";
import { nodeTint } from "./palette";
import { PipeLayer } from "./PipeLayer";
import { PortRipples } from "./PortRipples";

const EXIT_S = 0.25;
/** Inside a split's open area the panel is drawn a little smaller. */
const SLOT_SCALE = 0.9;

/**
 * An old page flips over into a hub card, up to five apps pop in around it,
 * pipes connect them all at once and pulses keep flowing into the hub. For
 * "everything connects to one thing" moments.
 */
export function HubMap({
  options,
  content,
  placement,
}: StyleProps<HubMapOptionSpecs, HubMapContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const labels = useMemo(() => parseNodes(content.nodes), [content.nodes]);
  const pipes = useMemo(() => hubLayout(labels.length), [labels.length]);
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;

  const motion = hubFrame(time);
  const tint = nodeTint(options.pipes, options.accent);
  const pulses = pipes.map((_, i) => pipePulse(time, i));

  const stage: ReactNode = (
    <HubPanel color={options.panel} motion={motion}>
      <PipeLayer
        pipes={pipes}
        motion={motion}
        pulses={pulses}
        accent={options.pipes === "accent" ? options.accent : null}
      />
      {pipes.map((p, i) => (
        <NodeTile
          key={p.slot}
          label={labels[i]}
          at={p.node}
          motion={motion}
          tint={tint}
        />
      ))}
      <FlipCard
        motion={motion}
        oldTitle={content.oldPage}
        hubTitle={content.hub}
        count={labels.length}
        card={options.card}
        tint={tint}
      />
      <PortRipples pipes={pipes} motion={motion} />
    </HubPanel>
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
