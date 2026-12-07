import { interStack } from "../../../shared/ink";
import type { ScenePalette } from "../palette";

/** The top bar of the drawn app: the camera cut-out, a screen name and a record button. */
export function HeaderFace({ palette }: { palette: ScenePalette }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: palette.panel,
        borderBottom: `2px solid ${palette.line}`,
        fontFamily: interStack,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 16,
          width: 120,
          height: 32,
          borderRadius: 16,
          background: "#0C0E12",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 62,
          fontSize: 36,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          color: palette.ink,
        }}
      >
        Drafts
      </div>
      <div
        style={{
          position: "absolute",
          right: 36,
          top: 60,
          height: 46,
          padding: "0 20px",
          borderRadius: 23,
          background: palette.accent,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 22,
          fontWeight: 700,
          color: "#FFFFFF",
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            background: "#FFFFFF",
          }}
        />
        Record
      </div>
    </div>
  );
}
