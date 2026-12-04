"use client";

import { useId, type ReactNode } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";
import { FROM_CARD, GROUP_H, TO_CARD } from "./arc-geometry";
import { ArcLine } from "./ArcLine";
import { ArcMarks } from "./ArcMarks";
import type { FlylineContentSpecs } from "./content";
import { FLYLINE_TIMING, flylineState } from "./flyline-motion";
import { LandingGlow } from "./LandingGlow";
import type { FlylineOptionSpecs } from "./options";
import { StatCard } from "./StatCard";
import { towardWhite } from "./tint";

const EXIT_S = 0.25;
/** Inside a split's open area the whole group is drawn smaller. */
const SLOT_STAGE = { width: 1080, height: GROUP_H + 200, scale: 0.8 };

/**
 * Two glass stat cards and a glowing line that flies from the first to the
 * second. The head leads with a comet tail, and the second card's outline
 * pulses with a ring and a glow behind it on the frame the line lands.
 */
export function CardFlyline({
  options,
  content,
  placement,
}: StyleProps<FlylineOptionSpecs, FlylineContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const haloId = `flyline-halo-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0 || (!content.fromValue && !content.toValue)) return null;

  const state = flylineState(time);
  const glow = options.glowColor;
  const rim = towardWhite(glow, 0.6);
  const card = {
    risePx: FLYLINE_TIMING.enterRisePx,
    cardColor: options.cardColor,
    glowColor: glow,
    rimColor: rim,
  };

  const group = (top: number): ReactNode => (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width: 1080,
        height: GROUP_H,
      }}
    >
      <LandingGlow
        rect={TO_CARD}
        color={glow}
        lit={state.lit}
        surge={state.surge}
      />
      <StatCard
        {...card}
        rect={FROM_CARD}
        label={content.fromLabel}
        value={content.fromValue}
        enter={state.enter[0]}
      />
      <StatCard
        {...card}
        rect={TO_CARD}
        label={content.toLabel}
        value={content.toValue}
        enter={state.enter[1]}
        pulse={state.pulse}
      />
      <svg
        width={1080}
        height={GROUP_H}
        viewBox={`0 0 1080 ${GROUP_H}`}
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
        aria-hidden
      >
        <defs>
          <radialGradient id={haloId}>
            <stop offset="0%" stopColor="rgba(255,255,255,0.6)" />
            <stop offset="30%" stopColor={rgba(towardWhite(glow, 0.33), 0.3)} />
            <stop offset="100%" stopColor={rgba(glow, 0)} />
          </radialGradient>
        </defs>
        {state.grow > 0 ? (
          <ArcLine
            state={state}
            glowColor={glow}
            softColor={towardWhite(glow, 0.17)}
          />
        ) : null}
        <ArcMarks
          state={state}
          glowColor={glow}
          rimColor={rim}
          haloId={haloId}
        />
      </svg>
    </div>
  );

  if (placement === "slot") {
    return (
      <div
        style={{
          position: "relative",
          flex: "none",
          width: SLOT_STAGE.width,
          height: SLOT_STAGE.height,
          transform: `scale(${SLOT_STAGE.scale})`,
          opacity: fade,
        }}
      >
        {group(100)}
      </div>
    );
  }
  return (
    <DesignFrame style={{ opacity: fade }}>
      {group(options.centerY - GROUP_H / 2)}
    </DesignFrame>
  );
}
