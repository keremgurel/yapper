import { useId } from "react";
import { interStack } from "../../shared/ink";
import { ASCENT_EM, BASELINE_EM, DESCENT_EM, WORD_BOX_EM } from "./fill-layout";
import {
  fillLevel,
  highlightOpacity,
  letterDrawn,
  outlineOpacity,
  waveAmplitude,
  wavePath,
  wavePhase,
} from "./fill-motion";

/** Long enough to cover the outline of any one letter, in ems. */
const DASH_EM = 9;
const STROKE_EM = 0.022;

const textProps = (size: number) => ({
  x: 540,
  y: BASELINE_EM * size,
  textAnchor: "middle" as const,
  style: {
    fontFamily: interStack,
    fontWeight: 900,
    fontSize: size,
    letterSpacing: "-0.02em",
  },
});

/**
 * The big word as SVG: an outline that draws on letter by letter, then a
 * liquid that rises inside the letters. The liquid and its bright surface
 * line are clipped to the word, so they only ever show inside it.
 */
export function FilledWord({
  word,
  size,
  time,
  top,
  color,
}: {
  word: string;
  size: number;
  time: number;
  top: number;
  color: string;
}) {
  const id = useId().replace(/:/g, "");
  const height = WORD_BOX_EM * size;
  const baseline = BASELINE_EM * size;
  const bottom = baseline + DESCENT_EM * size;
  // Past the tallest letter by the wave's height, so a full word has no gaps.
  const peak = baseline - ASCENT_EM * size - 0.08 * size;
  const level = fillLevel(time);
  const y = bottom + (peak - bottom) * level;
  const amplitude = waveAmplitude(time) * size;
  const phase = wavePhase(time);
  const wavelength = 2.6 * size;
  const dash = DASH_EM * size;
  const letters = [...word];
  const ring = (STROKE_EM * size) / 2 + 0.75;

  return (
    <svg
      width={1080}
      height={height}
      viewBox={`0 0 1080 ${height}`}
      style={{
        position: "absolute",
        left: 0,
        top,
        overflow: "visible",
        filter: "drop-shadow(0 3px 18px rgba(0,0,0,0.38))",
      }}
    >
      <defs>
        <clipPath id={`${id}-word`}>
          <text {...textProps(size)}>{word}</text>
        </clipPath>
        {/*
          Inter's letters are built from overlapping parts, so a stroke on
          the text also draws the seams inside each letter. This ring, a
          band either side of the true edge, keeps only the outer outline.
        */}
        <filter id={`${id}-ring`} x="-5%" y="-20%" width="110%" height="140%">
          <feMorphology
            in="SourceGraphic"
            operator="dilate"
            radius={ring}
            result="out"
          />
          <feMorphology
            in="SourceGraphic"
            operator="erode"
            radius={ring}
            result="in"
          />
          <feComposite in="out" in2="in" operator="out" />
        </filter>
        <mask
          id={`${id}-edge`}
          maskUnits="userSpaceOnUse"
          x={0}
          y={-size}
          width={1080}
          height={height + 2 * size}
        >
          <text {...textProps(size)} fill="#FFFFFF" filter={`url(#${id}-ring)`}>
            {word}
          </text>
        </mask>
        <linearGradient id={`${id}-depth`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      {level > 0 ? (
        <g clipPath={`url(#${id}-word)`}>
          <path
            d={wavePath(
              y - amplitude * 0.9,
              amplitude * 0.8,
              -phase * 1.3 + 1.7,
              wavelength * 0.8,
              bottom + 4,
              true,
            )}
            fill={color}
            opacity={0.5}
          />
          <path
            d={wavePath(y, amplitude, phase, wavelength, bottom + 4, true)}
            fill={color}
          />
          <rect
            x={0}
            y={peak}
            width={1080}
            height={bottom - peak}
            fill={`url(#${id}-depth)`}
          />
          <path
            d={wavePath(y, amplitude, phase, wavelength, bottom, false)}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={0.03 * size}
            strokeOpacity={0.75 * highlightOpacity(time)}
            style={{ filter: `blur(${(0.012 * size).toFixed(2)}px)` }}
          />
        </g>
      ) : null}
      <text
        {...textProps(size)}
        mask={`url(#${id}-edge)`}
        fill="none"
        stroke={color}
        strokeWidth={STROKE_EM * size}
        strokeLinejoin="round"
        opacity={outlineOpacity(time)}
      >
        {letters.map((letter, i) => (
          <tspan
            key={i}
            strokeDasharray={`${dash} ${dash}`}
            strokeDashoffset={(dash * (1 - letterDrawn(time, i))).toFixed(1)}
          >
            {letter}
          </tspan>
        ))}
      </text>
    </svg>
  );
}
