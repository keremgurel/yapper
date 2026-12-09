import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { FONT, LINE } from "./prompt-layout";

/**
 * The prompt as it is typed, or the placeholder before the first key. The
 * untyped rest is laid out clear, so every word is already where it will
 * end up and nothing jumps to the next line halfway through a word.
 */
export function PromptText({
  text,
  typed,
  placeholder,
  caret,
  ink,
  accent,
}: {
  text: string;
  typed: number;
  placeholder: string;
  caret: number;
  ink: string;
  accent: string;
}) {
  const caretMark = (
    <span style={{ position: "relative" }}>
      <span
        style={{
          position: "absolute",
          left: 2,
          top: FONT * 0.1,
          width: 4,
          height: FONT * 1.08,
          borderRadius: 2,
          opacity: caret,
          background: accent,
        }}
      />
    </span>
  );
  return (
    <div
      style={{
        position: "relative",
        fontFamily: interStack,
        fontSize: FONT,
        fontWeight: 500,
        lineHeight: LINE,
        letterSpacing: "-0.018em",
        color: ink,
        overflowWrap: "break-word",
      }}
    >
      {typed === 0 && placeholder ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            color: rgba(ink, 0.36),
            whiteSpace: "nowrap",
          }}
        >
          {placeholder}
        </div>
      ) : null}
      <span>{text.slice(0, typed)}</span>
      {caretMark}
      <span style={{ color: "transparent" }}>{text.slice(typed)}</span>
    </div>
  );
}
