import { interStack } from "../../shared/ink";
import { glitchFrame, snapScale, type SwapState } from "./glitch-motion";
import { GlitchWord } from "./GlitchWord";

export const WORD_LINE_HEIGHT = 1.05;

/** The ending on its own line: glitching, holding clean, or landed in the accent colour. */
export function SwapWord({
  words,
  state,
  size,
  top,
  textColor,
  accent,
}: {
  words: string[];
  state: SwapState;
  size: number;
  top: number;
  textColor: string;
  accent: string;
}) {
  const last = words.length - 1;
  const height = size * WORD_LINE_HEIGHT;
  const box = {
    position: "absolute" as const,
    left: 0,
    width: 1080,
    top,
    fontFamily: interStack,
    fontWeight: 900,
    fontSize: size,
    lineHeight: WORD_LINE_HEIGHT,
    letterSpacing: "-0.04em",
    textShadow: "0 3px 26px rgba(0,0,0,0.42), 0 1px 3px rgba(0,0,0,0.3)",
  };

  if (state.glitch) {
    const frame = glitchFrame(state.glitch);
    const index = frame.showNew ? state.glitch.to : state.glitch.from;
    if (index < 0) return null;
    return (
      <div style={box}>
        <GlitchWord
          text={words[index]}
          frame={frame}
          color={textColor}
          height={height}
        />
      </div>
    );
  }
  if (state.word < 0) return null;
  const landed = state.word === last;
  return (
    <div
      style={{
        ...box,
        textAlign: "center",
        whiteSpace: "nowrap",
        color: landed ? accent : textColor,
        transform: landed
          ? `scale(${snapScale(state.landedS).toFixed(4)})`
          : undefined,
      }}
    >
      {words[state.word]}
    </div>
  );
}
