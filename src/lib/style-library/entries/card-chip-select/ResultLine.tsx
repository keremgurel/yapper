"use client";

import { faintTextShadow, interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { RESULT_CHARS, noteIn } from "./chip-motion";
import { inkOn } from "./chip-paint";
import { MaskRise } from "./MaskRise";

/** The result rising character by character under the picked chip, then the note popping in. */
export function ResultLine({
  frame,
  result,
  note,
  top,
  size,
  noteTop,
  textColor,
  noteColor,
}: {
  frame: number;
  result: string;
  note: string;
  top: number;
  size: number;
  noteTop: number;
  textColor: string;
  noteColor: string;
}) {
  const pop = noteIn(frame);
  return (
    <>
      {result ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top,
            textAlign: "center",
            fontFamily: interStack,
            fontSize: size,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: "-0.05em",
            fontVariantNumeric: "tabular-nums",
            color: textColor,
            textShadow: `${faintTextShadow}, 0 6px 30px rgba(0,0,0,0.35)`,
            opacity: frame >= RESULT_CHARS.start ? 1 : 0,
          }}
        >
          <MaskRise text={result} by="char" frame={frame} {...RESULT_CHARS} />
        </div>
      ) : null}
      {note && pop > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: noteTop,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "14px 30px",
              borderRadius: 99,
              background: noteColor,
              color: inkOn(noteColor),
              fontFamily: interStack,
              fontSize: 38,
              fontWeight: 600,
              whiteSpace: "nowrap",
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3), 0 10px 26px -10px ${rgba(noteColor, 0.8)}`,
              opacity: Math.min(1, pop * 1.5),
              transform: `translateY(${((1 - pop) * 16).toFixed(2)}px) scale(${(0.8 + 0.2 * pop).toFixed(3)})`,
            }}
          >
            {note}
          </div>
        </div>
      ) : null}
    </>
  );
}
