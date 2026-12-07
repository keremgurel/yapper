import { interStack } from "../../../shared/ink";
import { rgba } from "../../../shared/rgba";
import type { ScenePalette } from "../palette";

/** Text line widths for each row, as placeholder bars. */
const ROWS = [
  [300, 190],
  [250, 220],
  [320, 160],
  [210, 240],
];

/** A list of saved ideas, the first two ticked off. */
export function ListFace({ palette }: { palette: ScenePalette }) {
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
          left: 28,
          top: 24,
          fontSize: 20,
          fontWeight: 700,
          color: palette.inkMuted,
        }}
      >
        Ideas
      </div>
      {ROWS.map(([a, b], i) => {
        const done = i < 2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 28,
              right: 28,
              top: 70 + i * 80,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 10,
                width: 36,
                height: 36,
                borderRadius: 18,
                boxSizing: "border-box",
                background: done ? palette.accent : "transparent",
                border: done ? "none" : `3px solid ${palette.inkFaint}`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 58,
                top: 8,
                width: a,
                height: 18,
                borderRadius: 9,
                background: done
                  ? rgba(palette.ink, 0.28)
                  : rgba(palette.ink, 0.7),
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 58,
                top: 38,
                width: b,
                height: 14,
                borderRadius: 7,
                background: rgba(palette.ink, 0.14),
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
