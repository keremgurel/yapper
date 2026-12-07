"use client";

import { useMemo, type ReactNode } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import { RisingWords } from "../../shared/RisingWords";
import { BoardCount } from "./BoardCount";
import { cardPose } from "./card-pose";
import { panelHeight } from "./checklist-layout";
import { ChecklistPanel } from "./ChecklistPanel";
import { FPS, checklistTimeline, pinnedCount } from "./checklist-timeline";
import type { TableToCardsContentSpecs } from "./content";
import { easeSnappy } from "./eases";
import { FlyingCard } from "./FlyingCard";
import { ListRow } from "./ListRow";
import type { TableToCardsOptionSpecs } from "./options";
import { inkOn, mixColor, rowSurface } from "./paint";
import { MIN_ROWS, parseRows } from "./parse-rows";

const EXIT_S = 0.25;
/** Inside another block's area the panel is drawn smaller. */
const SLOT_SCALE = 0.6;

/**
 * A checklist whose boxes tick one by one; then each ticked row lifts, arcs
 * up out of the list and turns into a card on the way, landing on the board
 * above with a slight tilt. Its place on the list stays as a dashed outline.
 */
export function TableToCards({
  options,
  content,
  placement,
}: StyleProps<TableToCardsOptionSpecs, TableToCardsContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const rows = useMemo(() => parseRows(content.rows), [content.rows]);
  const timeline = useMemo(() => checklistTimeline(rows.length), [rows.length]);
  if (rows.length < MIN_ROWS) return null;
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;

  const frame = time * FPS;
  const count = rows.length;
  const height = panelHeight(count);
  const panelIn = ramp(frame, 0, 18, easeSnappy);
  const slideX = (1 - panelIn) * 160;
  const ink = inkOn(options.panelColor);
  const surface = rowSurface(options.panelColor);
  const colors = {
    rowSurface: mixColor(surface, options.accent, 0.08),
    rowInk: ink,
    card: options.cardColor,
    cardInk: inkOn(options.cardColor),
    accent: options.accent,
  };

  const stage: ReactNode = (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height }}>
      <ChecklistPanel
        height={height}
        slideX={slideX}
        opacity={panelIn}
        color={options.panelColor}
        ink={ink}
        listTitle={content.listTitle}
        title={
          content.boardTitle ? (
            <RisingWords
              text={content.boardTitle}
              size={40}
              startS={4 / FPS}
              gapS={5 / FPS}
              wordS={18 / FPS}
              style={{
                justifyContent: "flex-start",
                textAlign: "left",
                fontFamily: interStack,
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: "44px",
                color: ink,
              }}
            />
          ) : (
            <span />
          )
        }
        count={
          content.countLabel ? (
            <BoardCount
              frame={frame}
              at={timeline.countAt}
              pinned={pinnedCount(frame, timeline)}
              label={content.countLabel}
              ink={ink}
              accent={options.accent}
            />
          ) : null
        }
      />
      {rows.map((row, i) => (
        <ListRow
          key={i}
          row={row}
          index={i}
          frame={frame}
          tickAt={timeline.tickAt[i]}
          flyAt={timeline.flyAt[i]}
          slideX={slideX}
          surface={surface}
          ink={ink}
          accent={options.accent}
        />
      ))}
      {rows.map((row, i) => {
        const pose = cardPose(frame, i, count, timeline);
        if (!pose) return null;
        return (
          <FlyingCard
            key={i}
            row={row}
            index={i}
            count={count}
            frame={frame}
            tickAt={timeline.tickAt[i]}
            pose={pose}
            colors={colors}
          />
        );
      })}
    </div>
  );

  if (placement === "slot") {
    return (
      <div
        style={{
          position: "relative",
          flex: "none",
          width: 1080,
          height,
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
          left: 0,
          top: options.top,
          width: 1080,
          height,
        }}
      >
        {stage}
      </div>
    </DesignFrame>
  );
}
