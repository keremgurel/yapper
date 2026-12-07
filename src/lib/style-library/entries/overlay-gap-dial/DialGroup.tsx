"use client";

import { ramp } from "../../runtime/easing";
import { GROUP } from "./dial-layout";
import { cameraPush, snappy } from "./dial-motion";
import { type DialScale, readoutChars } from "./dial-scale";
import { dialState } from "./dial-state";
import { DialReadout } from "./DialReadout";
import { DialRuler } from "./DialRuler";
import { GapMarks } from "./GapMarks";
import type { RowPlan } from "./row-layout";
import { SelectionFrame } from "./SelectionFrame";
import { WordBlock } from "./WordBlock";

export interface DialLook {
  blockColor: string;
  accent: string;
}

/** The readout, ruler, row, selection and marks, drawn from the top of the group. */
export function DialGroup({
  frame,
  top,
  label,
  unit,
  words,
  scale,
  plan,
  look,
}: {
  frame: number;
  top: number;
  label: string;
  unit: string;
  words: string[];
  scale: DialScale;
  plan: RowPlan;
  look: DialLook;
}) {
  const s = dialState(frame, scale, plan);
  const middle = (words.length - 1) / 2;
  const marksIn = ramp(frame, 14, 10);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width: 1080,
        height: GROUP.height,
        transform: `scale(${cameraPush(frame).toFixed(5)})`,
        transformOrigin: "50% 55%",
      }}
    >
      <DialReadout
        frame={frame}
        label={label}
        shown={s.shown}
        unit={unit}
        chars={readoutChars(scale)}
        heat={s.heat}
        pulse={s.pulse}
        accent={look.accent}
      />
      <DialRuler
        scale={scale}
        value={s.value}
        opacity={ramp(frame, 12, 16)}
        heat={s.heat}
        accent={look.accent}
      />
      {words.map((word, i) => {
        const rise = ramp(frame, 1 + i * 2, 16, snappy);
        return (
          <WordBlock
            key={i}
            word={word}
            x={s.row.xs[i]}
            top={GROUP.rowY}
            width={plan.widths[i]}
            font={plan.font}
            picked={i === 0}
            color={look.blockColor}
            vx={(i - middle) * s.gapSpeed}
            opacity={rise}
            rise={(1 - rise) * 28}
          />
        );
      })}
      <SelectionFrame
        frame={frame}
        startX={s.row.startX}
        total={s.row.total}
        rowTop={GROUP.rowY}
      />
      <div style={{ position: "absolute", inset: 0, opacity: marksIn }}>
        {s.row.xs.slice(0, -1).map((x, i) => (
          <GapMarks
            key={i}
            frame={frame}
            index={i}
            x={x + plan.widths[i]}
            gap={s.gap}
            shown={s.shown}
            pulse={s.pulse}
            accent={look.accent}
          />
        ))}
      </div>
    </div>
  );
}
