"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import type { MarkerUnderlineContentSpecs } from "./content";
import { drawProgress, lineProgress, pushScale } from "./motion";
import type { MarkerUnderlineOptionSpecs } from "./options";
import { TitleScrim } from "./TitleScrim";
import { breakLines, fitSize, TITLE_WIDTH, tokenize } from "./title-layout";
import { TitleLine } from "./TitleLine";

const EXIT_S = 0.2;
const LINE_HEIGHT = 1.12;

/**
 * A big title settles line by line, then a marker stroke draws fast under
 * the key word, right against the letters.
 */
export function MarkerUnderlineTitle({
  options,
  content,
}: StyleProps<MarkerUnderlineOptionSpecs, MarkerUnderlineContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const { lines, size } = useMemo(() => {
    const tokens = tokenize(content.title, content.mark);
    const fitted = fitSize(tokens);
    return { lines: breakLines(tokens, fitted), size: fitted };
  }, [content.title, content.mark]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || lines.length === 0) return null;
  const draw = drawProgress(time, lines.length);
  const height = lines.length * size * LINE_HEIGHT;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <TitleScrim
        centerY={options.centerY}
        height={height}
        strength={lineProgress(time, 0)}
      />
      <div
        style={{
          position: "absolute",
          left: (1080 - TITLE_WIDTH) / 2,
          width: TITLE_WIDTH,
          top: options.centerY - height / 2,
          transform: `scale(${pushScale(time).toFixed(5)})`,
          fontFamily: interStack,
          fontWeight: 700,
          fontSize: size,
          lineHeight: LINE_HEIGHT,
          letterSpacing: "-0.028em",
          textAlign: "center",
          color: options.textColor,
          textShadow: "0 2px 24px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.3)",
        }}
      >
        {lines.map((tokens, i) => (
          <TitleLine
            key={i}
            tokens={tokens}
            size={size}
            progress={lineProgress(time, i)}
            draw={draw}
            markerColor={options.markerColor}
          />
        ))}
      </div>
    </DesignFrame>
  );
}
