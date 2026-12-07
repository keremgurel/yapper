"use client";

import { faintTextShadow, interStack } from "../../shared/ink";
import { RisingWords } from "../../shared/RisingWords";

/**
 * The line under the overview, drawn flat on the frame below the cards. It
 * fades in during the last flight and its words rise as the camera lands.
 */
export function ClosingLine({
  text,
  shown,
  startS,
  color,
}: {
  text: string;
  shown: number;
  startS: number;
  color: string;
}) {
  if (shown <= 0) return null;
  return (
    <RisingWords
      text={text}
      size={88}
      startS={startS}
      gapS={3 / 30}
      wordS={22 / 30}
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: 1475,
        opacity: shown,
        fontFamily: interStack,
        fontWeight: 800,
        lineHeight: 1.04,
        letterSpacing: "-0.035em",
        color,
        textShadow: faintTextShadow,
      }}
    />
  );
}
