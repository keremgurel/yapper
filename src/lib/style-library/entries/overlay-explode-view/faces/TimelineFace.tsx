import { interStack } from "../../../shared/ink";
import { rgba } from "../../../shared/rgba";
import type { ScenePalette } from "../palette";

/** Clip widths along the track, in pixels, with a 6 px cut between each. */
const CLIPS = [96, 64, 120, 52, 88, 58];
const CLIP_LEFTS = CLIPS.map((_, i) =>
  CLIPS.slice(0, i).reduce((sum, w) => sum + w + 6, 0),
);
/** Waveform bar heights, 0..1. */
const WAVE = [
  0.4, 0.7, 0.5, 0.9, 0.6, 0.3, 0.8, 0.55, 0.95, 0.45, 0.7, 0.35, 0.6, 0.85,
  0.5, 0.25, 0.65, 0.8, 0.4, 0.7, 0.5, 0.9, 0.6, 0.3, 0.75, 0.5,
];

/** The edit timeline: a row of clips, the sound under it, and the playhead. */
export function TimelineFace({ palette }: { palette: ScenePalette }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: palette.panel,
        boxShadow: `inset 0 0 0 2px ${palette.line}`,
        borderRadius: "inherit",
        fontFamily: interStack,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 24,
          top: 18,
          fontSize: 20,
          fontWeight: 700,
          color: palette.inkMuted,
        }}
      >
        Timeline
      </div>
      <div style={{ position: "absolute", left: 24, top: 58, height: 52 }}>
        {CLIPS.map((w, i) => {
          const left = CLIP_LEFTS[i];
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left,
                width: w,
                height: 52,
                borderRadius: 10,
                background: rgba(palette.accent, i % 2 ? 0.55 : 0.85),
              }}
            />
          );
        })}
      </div>
      {WAVE.map((h, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 26 + i * 19,
            top: 138 - h * 15,
            width: 9,
            height: h * 30,
            borderRadius: 5,
            background: palette.inkFaint,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 232,
          top: 46,
          width: 4,
          height: 116,
          borderRadius: 2,
          background: palette.ink,
        }}
      />
    </div>
  );
}
