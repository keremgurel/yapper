"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import type { StatRollContentSpecs } from "./content";
import { CountingNumber } from "./CountingNumber";
import type { StatRollOptionSpecs } from "./options";
import { formatStat, parseStat } from "./parse-stat";
import { countAt, holdPush, numberPose, wordPose } from "./roll-motion";
import { SideWord } from "./SideWord";
import { GAP, LINE_WIDTH, WORD_SIZE, statLayout } from "./stat-layout";
import { StatScrim } from "./StatScrim";

const EXIT_S = 0.3;

/**
 * One stat said as a sentence: light words either side of a huge, heavy
 * number. The number counts up from zero while it pulls into focus and lands
 * crisp on its value; the words drift in out of blur beside it.
 */
export function StatRoll({
  options,
  content,
}: StyleProps<StatRollOptionSpecs, StatRollContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const number = content.number.trim();
  const before = content.before.trim();
  const after = content.after.trim();
  const stat = useMemo(() => parseStat(number), [number]);
  const layout = useMemo(
    () => statLayout(before, number, after),
    [before, number, after],
  );
  const shown = presence(time, durationS, 0, EXIT_S);
  if (!number || shown <= 0) return null;

  const counted = stat ? formatStat(stat, stat.value * countAt(time)) : number;
  const lineHeight = layout.numberSize * 1.05;
  const blockHeight = layout.wrapped
    ? lineHeight + WORD_SIZE * 1.5
    : lineHeight;
  const afterWord = after ? (
    <SideWord text={after} pose={wordPose(time, 1)} color={options.wordColor} />
  ) : null;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <StatScrim
        centerY={options.centerY}
        height={blockHeight}
        strength={Math.min(1, time / 0.4)}
      />
      <div
        style={{
          position: "absolute",
          left: (1080 - LINE_WIDTH) / 2,
          width: LINE_WIDTH,
          top: options.centerY - blockHeight / 2,
          height: blockHeight,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: WORD_SIZE * 0.3,
          transform: `scale(${holdPush(time).toFixed(4)})`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "center",
            gap: GAP,
          }}
        >
          {before ? (
            <SideWord
              text={before}
              pose={wordPose(time, -1)}
              color={options.wordColor}
            />
          ) : null}
          <CountingNumber
            finalText={number}
            shownText={counted}
            size={layout.numberSize}
            pose={numberPose(time)}
            color={options.numberColor}
          />
          {layout.wrapped ? null : afterWord}
        </div>
        {layout.wrapped ? afterWord : null}
      </div>
    </DesignFrame>
  );
}
