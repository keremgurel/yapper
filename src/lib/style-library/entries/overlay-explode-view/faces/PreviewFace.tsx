import { interStack } from "../../../shared/ink";
import { rgba } from "../../../shared/rgba";
import type { ScenePalette } from "../palette";

/** The take being edited: a thumbnail with a play button, its name and length. */
export function PreviewFace({ palette }: { palette: ScenePalette }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: palette.panel,
        boxShadow: `inset 0 0 0 2px ${palette.line}`,
        borderRadius: "inherit",
        padding: 24,
        boxSizing: "border-box",
        fontFamily: interStack,
      }}
    >
      <div
        style={{
          position: "relative",
          height: 250,
          borderRadius: 18,
          overflow: "hidden",
          background: `linear-gradient(150deg, ${rgba(palette.accent, 0.95)} 0%, ${rgba(palette.accent, 0.55)} 45%, #262B36 100%)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 208,
            top: 85,
            width: 80,
            height: 80,
            borderRadius: 40,
            background: "rgba(255,255,255,0.92)",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 32,
              top: 24,
              width: 0,
              height: 0,
              borderTop: "16px solid transparent",
              borderBottom: "16px solid transparent",
              borderLeft: `26px solid ${palette.ink}`,
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            right: 16,
            bottom: 16,
            padding: "4px 12px",
            borderRadius: 10,
            background: "rgba(10,12,16,0.6)",
            fontSize: 20,
            fontWeight: 700,
            color: "#FFFFFF",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          0:42
        </div>
      </div>
      <div
        style={{
          marginTop: 22,
          fontSize: 30,
          fontWeight: 750,
          letterSpacing: "-0.02em",
          color: palette.ink,
        }}
      >
        Take 3
      </div>
      <div
        style={{
          marginTop: 6,
          fontSize: 22,
          fontWeight: 500,
          color: palette.inkMuted,
        }}
      >
        Ready to cut
      </div>
    </div>
  );
}
