"use client";

import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { CARD } from "./crowd-layout";
import { inkOn } from "./palettes";

const FACE = 44;
const DONE = "#12B76A";

export interface CrowdMember {
  name: string;
  color: string;
  /** Pop of this person's face, 0 before they arrive. */
  pop: number;
}

/**
 * The card's top row: a face for each person, popping in as they arrive,
 * and a status that says who is typing, then how many are here.
 */
export function CardHeader({
  members,
  typist,
  done,
  ink,
}: {
  members: CrowdMember[];
  typist: string;
  done: number;
  ink: string;
}) {
  const finished = done > 0.5;
  return (
    <div style={{ display: "flex", alignItems: "center", height: CARD.row }}>
      <span style={{ display: "flex" }}>
        {members.map((m, i) => (
          <span
            key={i}
            style={{
              position: "relative",
              width: (i ? FACE - 12 : FACE) * Math.min(1, Math.max(0, m.pop)),
              height: FACE,
            }}
          >
            <span
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: FACE,
                height: FACE,
                borderRadius: FACE / 2,
                background: m.color,
                border: "3px solid #FFFFFF",
                boxSizing: "border-box",
                display: "grid",
                placeItems: "center",
                color: inkOn(m.color),
                fontFamily: interStack,
                fontSize: 19,
                fontWeight: 800,
                transform: `scale(${Math.max(0, m.pop).toFixed(4)})`,
                opacity: Math.min(1, Math.max(0, m.pop * 3)),
              }}
            >
              {m.name.slice(0, 1).toUpperCase()}
            </span>
          </span>
        ))}
      </span>
      <span
        style={{
          marginLeft: "auto",
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          height: 44,
          padding: "0 18px",
          borderRadius: 22,
          background: finished ? rgba(DONE, 0.12) : rgba(ink, 0.06),
          border: `1px solid ${finished ? rgba(DONE, 0.35) : rgba(ink, 0.12)}`,
          transform: `scale(${(1 + 0.06 * Math.sin(Math.PI * done)).toFixed(4)})`,
          fontFamily: interStack,
          fontSize: 25,
          fontWeight: 600,
          color: finished ? DONE : rgba(ink, 0.6),
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            background: finished ? DONE : rgba(ink, 0.4),
          }}
        />
        {finished ? `${members.length} here` : `${typist} is typing`}
      </span>
    </div>
  );
}
