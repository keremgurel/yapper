"use client";

import { rgba } from "../../shared/rgba";

/**
 * One short bar per card across the top. Cards already seen are full, this
 * card's bar fills in the accent while the camera holds, so a hold is never
 * a still frame.
 */
export function StepBar({
  count,
  index,
  hold,
  accent,
  track,
  done,
}: {
  count: number;
  index: number;
  hold: number;
  accent: string;
  track: string;
  done: string;
}) {
  return (
    <div style={{ display: "flex", gap: 14 }}>
      {Array.from({ length: count }, (_, k) => {
        const fill = k < index ? 1 : k === index ? hold : 0;
        return (
          <div
            key={k}
            style={{
              flex: 1,
              height: 8,
              borderRadius: 4,
              background: track,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${(fill * 100).toFixed(2)}%`,
                borderRadius: 4,
                background: k === index ? accent : done,
                boxShadow:
                  k === index ? `0 0 14px ${rgba(accent, 0.55)}` : undefined,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
