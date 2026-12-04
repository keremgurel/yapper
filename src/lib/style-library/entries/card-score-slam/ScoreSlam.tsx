"use client";

import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";
import type { ScoreSlamContentSpecs } from "./content";
import { Shards, Sparks } from "./Debris";
import { ImpactRing } from "./ImpactRing";
import type { ScoreSlamOptionSpecs } from "./options";
import { CARD_W, SlamCard } from "./SlamCard";
import { cardPose, flash, push, shake } from "./slam-motion";
import { FPS } from "./timing";

const EXIT_S = 0.25;
const CX = 540;
/** Where the shards start, as in the recipe: about a quarter of the card's width and a third of its height out. */
const SHARD_EDGE = { x: CARD_W * 0.24, y: 110 };

/**
 * One big number slammed down from in front of the camera: it hangs, falls,
 * hits with a ring, shards, sparks, a shake and a flash, squashes and
 * settles, then the number and the label land once more.
 */
export function ScoreSlam({
  options,
  content,
}: StyleProps<ScoreSlamOptionSpecs, ScoreSlamContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !content.number) return null;
  const frame = time * FPS;
  const jolt = shake(frame);
  const white = flash(frame);
  const burst = options.burstColor;

  return (
    <DesignFrame style={{ opacity: shown }}>
      {white > 0 ? (
        <div
          style={{
            position: "absolute",
            left: CX - 900,
            top: options.centerY - 900,
            width: 1800,
            height: 1800,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${rgba("#FFFAF0", white * 2)} 0%, ${rgba("#FFFAF0", white)} 35%, ${rgba("#FFFAF0", 0)} 70%)`,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: CX,
          top: options.centerY,
          transform: `translate(${jolt.x.toFixed(2)}px, ${jolt.y.toFixed(2)}px) scale(${push(frame).toFixed(5)})`,
        }}
      >
        <ImpactRing frame={frame} color={burst} />
        <Sparks frame={frame} color={burst} />
        <SlamCard
          frame={frame}
          pose={cardPose(frame)}
          number={content.number}
          label={content.label}
          numberColor={options.numberColor}
          burstColor={burst}
          cardColor={options.cardColor}
        />
        <Shards
          frame={frame}
          color={burst}
          edgeX={SHARD_EDGE.x}
          edgeY={SHARD_EDGE.y}
        />
      </div>
    </DesignFrame>
  );
}
