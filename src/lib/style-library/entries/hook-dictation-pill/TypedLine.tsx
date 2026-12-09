import { interStack } from "../../shared/ink";
import { mixHex } from "../../shared/mix-hex";
import { SAND } from "./palette";
import { LINE_HEIGHT } from "./pill-layout";

interface Props {
  text: string;
  typed: number;
  caret: number;
  glow: number;
  warm: string;
  fontSize: number;
}

/**
 * The dictated line and its caret. The untyped rest is laid out but clear, so
 * every word sits where it will end up and nothing jumps to the next line
 * halfway through a word. The caret hangs off a plain inline span: it takes
 * no room and, unlike an inline block, offers no place to break a word.
 */
export function TypedLine({ text, typed, caret, glow, warm, fontSize }: Props) {
  return (
    <div
      style={{
        position: "relative",
        flex: 1,
        minWidth: 0,
        fontFamily: interStack,
        fontSize,
        fontWeight: 500,
        lineHeight: LINE_HEIGHT,
        letterSpacing: "-0.015em",
        color: SAND.ink,
        overflowWrap: "break-word",
      }}
    >
      <span>{text.slice(0, typed)}</span>
      <span style={{ position: "relative" }}>
        <span
          style={{
            position: "absolute",
            left: 3,
            top: fontSize * 0.04,
            width: 4,
            height: fontSize * 1.1,
            borderRadius: 2,
            opacity: caret,
            background: mixHex(SAND.ink, warm, 0.8 * glow),
          }}
        />
      </span>
      <span style={{ color: "transparent" }}>{text.slice(typed)}</span>
    </div>
  );
}
