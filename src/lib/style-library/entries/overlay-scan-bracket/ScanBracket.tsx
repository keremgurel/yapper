"use client";

import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { Bracket, type Corner } from "./Bracket";
import type { ScanBracketContentSpecs } from "./content";
import { fitSize } from "./fit";
import { FocusScrim } from "./FocusScrim";
import type { ScanBracketOptionSpecs } from "./options";
import { PhraseLayers } from "./PhraseLayers";
import {
  bracketPose,
  lockFlash,
  resolvedTo,
  scanAt,
  tagPop,
  textArrive,
} from "./scan-motion";
import { ScanLine } from "./ScanLine";
import { Tag } from "./Tag";

const EXIT_S = 0.3;
const CORNERS: Corner[] = ["tl", "tr", "bl", "br"];

/**
 * A short phrase or number that four corner brackets fly in and lock onto
 * with a snap. A scan line passes once and leaves the phrase sharp, then a
 * small tag pops at the top left bracket.
 */
export function ScanBracket({
  options,
  content,
}: StyleProps<ScanBracketOptionSpecs, ScanBracketContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const shown = presence(time, durationS, 0, EXIT_S);
  const text = content.focus.trim();
  if (shown <= 0 || !text) return null;

  const size = fitSize(text);
  const padding = `${Math.round(0.34 * size)}px ${Math.round(0.42 * size)}px`;
  const arm = Math.round(Math.min(96, Math.max(60, 0.56 * size)));
  const arrive = textArrive(time);
  const pose = bracketPose(time);
  const flash = lockFlash(time);
  const scan = scanAt(time);
  const tag = tagPop(time);

  return (
    <DesignFrame style={{ opacity: shown }}>
      <FocusScrim
        centerY={options.centerY}
        height={1.7 * size}
        strength={arrive.opacity}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: options.centerY,
          display: "flex",
          justifyContent: "center",
          transform: "translateY(-50%)",
          fontFamily: interStack,
        }}
      >
        <div
          style={{
            position: "relative",
            display: "inline-block",
            padding,
            fontSize: size,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: "-0.045em",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 18,
              background: rgba(options.accent, 0.16 * flash),
            }}
          />
          <div style={{ visibility: "hidden", whiteSpace: "nowrap" }}>
            {text}
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: arrive.opacity,
              transform: `scale(${arrive.scale.toFixed(4)})`,
            }}
          >
            <PhraseLayers
              text={text}
              size={size}
              padding={padding}
              resolved={resolvedTo(time)}
              color={options.textColor}
            />
          </div>
          {scan !== null ? (
            <ScanLine at={scan} accent={options.accent} />
          ) : null}
          {CORNERS.map((corner) => (
            <Bracket
              key={corner}
              corner={corner}
              arm={arm}
              pose={pose}
              flash={flash}
              accent={options.accent}
            />
          ))}
          {content.tag.trim() ? (
            <Tag
              text={content.tag.trim()}
              accent={options.accent}
              scale={tag.scale}
              opacity={tag.opacity}
            />
          ) : null}
        </div>
      </div>
    </DesignFrame>
  );
}
