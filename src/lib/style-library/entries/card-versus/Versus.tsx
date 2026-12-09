"use client";

import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import { CARD_GAP, sharedTitleSize } from "./card-layout";
import type { VersusContentSpecs } from "./content";
import { ImpactFlash } from "./ImpactFlash";
import type { VersusOptionSpecs } from "./options";
import { VersusCard, type CardRole } from "./VersusCard";
import {
  badgePose,
  cardPose,
  checkPop,
  flashAt,
  ringAt,
  verdict,
} from "./versus-motion";
import { VsBadge } from "./VsBadge";

const EXIT_S = 0.3;

/**
 * Two options as cards that slam in from the sides and collide in the middle
 * under a vs badge, then the winner lights up with a check and the loser
 * dims.
 */
export function Versus({
  options,
  content,
}: StyleProps<VersusOptionSpecs, VersusContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !content.leftTitle || !content.rightTitle) return null;

  const pose = cardPose(time);
  const badge = badgePose(time);
  const titleSize = sharedTitleSize(content.leftTitle, content.rightTitle);
  const role = (side: "left" | "right"): CardRole =>
    content.winner === "none"
      ? "even"
      : content.winner === side
        ? "winner"
        : "loser";
  const card = (side: "left" | "right") => (
    <VersusCard
      side={side}
      title={side === "left" ? content.leftTitle : content.rightTitle}
      detail={side === "left" ? content.leftDetail : content.rightDetail}
      titleSize={titleSize}
      pose={pose}
      role={role(side)}
      verdict={verdict(time, role(side) === "winner")}
      check={checkPop(time)}
      accent={options.accent}
    />
  );

  return (
    <DesignFrame style={{ opacity: shown, fontFamily: interStack }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: options.centerY,
          display: "flex",
          justifyContent: "center",
          alignItems: "stretch",
          gap: CARD_GAP,
          transform: `translateY(-50%) translateY(${pose.shakeY.toFixed(2)}px)`,
        }}
      >
        {card("left")}
        {card("right")}
      </div>
      <ImpactFlash
        centerY={options.centerY}
        flash={flashAt(time)}
        ring={ringAt(time)}
      />
      <VsBadge centerY={options.centerY} {...badge} />
    </DesignFrame>
  );
}
