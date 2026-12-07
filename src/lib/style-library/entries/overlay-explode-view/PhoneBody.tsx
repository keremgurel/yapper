import { rgba } from "../../shared/rgba";
import type { StackBeats } from "./explode-motion";
import type { ScenePalette } from "./palette";
import { PAGE, PHONE_LAYERS } from "./phone-layers";

const BEZEL = 16;

/**
 * Everything that stays on the table: the soft contact shadow, the phone's
 * body and side, and the screen with a dashed slot where each rising layer
 * sits. The sweep of light after the landing is clipped to the screen.
 */
export function PhoneBody({
  palette,
  beats,
  rising,
}: {
  palette: ScenePalette;
  beats: StackBeats;
  rising: readonly number[];
}) {
  const press = Math.max(0, beats.thud / 8);
  const outer = {
    position: "absolute" as const,
    left: -BEZEL,
    top: -BEZEL,
    width: PAGE.width + BEZEL * 2,
    height: PAGE.height + BEZEL * 2,
    borderRadius: PAGE.radius + BEZEL,
  };
  return (
    <>
      <div
        style={{
          ...outer,
          background: rgba(
            palette.shadow,
            0.5 - 0.12 * beats.spread + 0.08 * press,
          ),
          filter: `blur(${(44 - 12 * press).toFixed(1)}px)`,
          transform: "translateZ(-30px) translate(30px, 40px)",
        }}
      />
      <div
        style={{
          ...outer,
          background: palette.body,
          transform: "translateZ(-16px)",
          filter: "brightness(0.7)",
        }}
      />
      <div style={{ ...outer, background: palette.body }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: PAGE.radius,
          overflow: "hidden",
          background: palette.screen,
          transform: "translateZ(0.5px)",
        }}
      >
        {rising.map((index) => {
          const layer = PHONE_LAYERS[index];
          return (
            <div
              key={index}
              style={{
                position: "absolute",
                left: layer.x + 10,
                top: layer.y + 10,
                width: layer.w - 20,
                height: layer.h - 20,
                borderRadius: 16,
                border: `3px dashed ${rgba(palette.accent, 0.45)}`,
                background: rgba(palette.accent, 0.04),
                boxSizing: "border-box",
                opacity: Math.min(1, beats.spread * 2),
              }}
            />
          );
        })}
        {beats.sheen > 0 && beats.sheen < 1 ? (
          <div
            style={{
              position: "absolute",
              top: -200,
              bottom: -200,
              width: 180,
              left: `${-40 + beats.sheen * 180}%`,
              transform: "rotate(20deg)",
              background:
                "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.65), rgba(255,255,255,0))",
            }}
          />
        ) : null}
      </div>
    </>
  );
}
