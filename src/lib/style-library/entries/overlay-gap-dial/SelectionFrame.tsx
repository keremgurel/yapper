"use client";

import { rgba } from "../../shared/rgba";
import { springFrom } from "./dial-motion";
import { SELECT_WHITE } from "./dial-paint";
import { ROW } from "./row-layout";

const PAD = 22;
const HANDLE = 14;
const HANDLES = [
  [0, 0],
  [0.5, 0],
  [1, 0],
  [0, 0.5],
  [1, 0.5],
  [0, 1],
  [0.5, 1],
  [1, 1],
] as const;

/**
 * The selection outline around the row: it closes in from 22 px outside on a
 * spring, then its eight handles pop in one after another. It follows the
 * row's width every frame.
 */
export function SelectionFrame({
  frame,
  startX,
  total,
  rowTop,
}: {
  frame: number;
  startX: number;
  total: number;
  rowTop: number;
}) {
  const closeIn = springFrom(frame, 4, { damping: 16, stiffness: 140 });
  const grow = (1 - closeIn) * 22;
  return (
    <div
      style={{
        position: "absolute",
        left: startX - PAD - grow,
        top: rowTop - PAD - grow,
        width: total + (PAD + grow) * 2,
        height: ROW.height + (PAD + grow) * 2,
        boxSizing: "border-box",
        border: `2px solid ${SELECT_WHITE}`,
        borderRadius: 6,
        opacity: Math.min(1, closeIn * 1.4),
        boxShadow: `0 0 0 1px ${rgba("#000000", 0.18)}`,
      }}
    >
      {HANDLES.map(([hx, hy], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${hx * 100}%`,
            top: `${hy * 100}%`,
            width: HANDLE,
            height: HANDLE,
            marginLeft: -HANDLE / 2,
            marginTop: -HANDLE / 2,
            boxSizing: "border-box",
            borderRadius: 3,
            background: "#15161A",
            border: `2px solid ${SELECT_WHITE}`,
            transform: `scale(${springFrom(frame, 7 + i * 1.2, { damping: 13, stiffness: 240 }).toFixed(4)})`,
          }}
        />
      ))}
    </div>
  );
}
