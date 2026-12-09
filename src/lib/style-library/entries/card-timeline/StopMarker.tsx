import { lerp } from "../../runtime/easing";
import { blurRise } from "../../shared/blur-rise";
import { rgba } from "../../shared/rgba";
import { mixHex } from "../../shared/mix-hex";
import { LINE_Y, STOP_ROOM } from "./panel-geometry";
import type { TimelineStop } from "./parse-stops";
import type { StopState } from "./timeline-motion";

const NODE_REST = 20;
const NODE_LIT = 36;
const CARD = "#16171B";

/**
 * One stop at card x `x`: a node on the line, the date above it and what
 * happened below. Lit in the accent while it is the current stop; once the
 * line moves on its date goes grey and smaller and its words fade, so only
 * one line of text is ever there to read. A ring spreads from the node as it
 * pops.
 */
export function StopMarker({
  stop,
  x,
  state,
  dateSize,
  accent,
}: {
  stop: TimelineStop;
  x: number;
  state: StopState;
  dateSize: number;
  accent: string;
}) {
  const c = state.current;
  const node = lerp(NODE_REST, NODE_LIT, c) * state.pop;
  const ring = state.reveal;
  const rise = blurRise(state.reveal, 40, 10);
  return (
    <>
      {ring > 0 && ring < 1 ? (
        <div
          style={{
            position: "absolute",
            left: x - lerp(20, 70, ring),
            top: LINE_Y - lerp(20, 70, ring),
            width: lerp(40, 140, ring),
            height: lerp(40, 140, ring),
            borderRadius: "50%",
            border: `3px solid ${rgba(accent, 0.8 * (1 - ring))}`,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: x - node / 2,
          top: LINE_Y - node / 2,
          width: node,
          height: node,
          borderRadius: "50%",
          background: mixHex("#8D8F96", accent, c),
          boxShadow: `0 0 0 ${(6 * c).toFixed(1)}px ${CARD}, 0 0 ${(30 * c).toFixed(1)}px ${rgba(accent, 0.8 * c)}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x - STOP_ROOM / 2,
          width: STOP_ROOM,
          bottom: `calc(100% - ${LINE_Y - 34}px)`,
          textAlign: "center",
          transformOrigin: "50% 100%",
          transform: `scale(${lerp(0.78, 1, c).toFixed(4)})`,
        }}
      >
        <span
          style={{
            ...rise,
            fontSize: dateSize,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: "-0.05em",
            fontVariantNumeric: "tabular-nums",
            color: mixHex("#FFFFFF", accent, c),
            opacity: state.reveal * lerp(0.42, 1, c),
          }}
        >
          {stop.date}
        </span>
      </div>
      {stop.label ? (
        <div
          style={{
            position: "absolute",
            left: x - STOP_ROOM / 2,
            width: STOP_ROOM,
            top: LINE_Y + 40,
            textAlign: "center",
          }}
        >
          <span
            style={{
              ...rise,
              fontSize: 44,
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              color: "#FFFFFF",
              textWrap: "balance",
              opacity: state.reveal * c * 0.94,
            }}
          >
            {stop.label}
          </span>
        </div>
      ) : null}
    </>
  );
}
