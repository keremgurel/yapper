import type { CSSProperties } from "react";
import { rgba } from "../../shared/rgba";
import {
  conicCss,
  linearCss,
  radialCss,
  RING_CENTRE,
  SMALL_CANVAS,
} from "./gradient-css";
import type { GradientState } from "./gradient-motion";
import type { GradientPalette } from "./palettes";

const layer = (
  background: string,
  opacity: number,
  extra?: CSSProperties,
): CSSProperties => ({
  position: "absolute",
  inset: 0,
  background,
  opacity,
  ...extra,
});

/**
 * The three gradient layers, painted on a 270 x 480 canvas and scaled 4x to
 * fill the frame. Only one leads at a time; the cross-fades are short and
 * both layers keep moving through them.
 */
export function GradientField({
  state,
  palette,
}: {
  state: GradientState;
  palette: GradientPalette;
}) {
  const { linear, radial, conic } = state.weights;
  const shade = palette.shade;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: SMALL_CANVAS.width,
          height: SMALL_CANVAS.height,
          transform: `scale(${SMALL_CANVAS.scale})`,
          transformOrigin: "0 0",
          overflow: "hidden",
        }}
      >
        {linear > 0.001 ? (
          <div style={layer(linearCss(state, palette), linear)} />
        ) : null}
        {radial > 0.001 ? (
          <div style={layer(radialCss(state, palette), radial)} />
        ) : null}
        {conic > 0.001 ? (
          <div style={{ position: "absolute", inset: 0, opacity: conic }}>
            <div
              style={layer(conicCss(state, palette), 1, {
                inset: -14,
                filter: "blur(9px)",
              })}
            />
            <div
              style={layer(
                `radial-gradient(ellipse 78% 62% at ${RING_CENTRE.x}% ${RING_CENTRE.y}%, ${rgba(shade, 0)} 18%, ${rgba(shade, 0.55)} 64%, ${rgba(shade, 0.92)} 100%)`,
                1,
              )}
            />
            <div
              style={layer(
                `linear-gradient(0deg, ${rgba(shade, 0.6)} 0%, ${rgba(shade, 0)} 50%)`,
                1,
              )}
            />
          </div>
        ) : null}
      </div>
      <div
        style={layer(
          `linear-gradient(0deg, ${rgba(shade, 0.45)} 0%, ${rgba(shade, 0)} 55%)`,
          1 - conic,
        )}
      />
      <div
        style={layer(
          `radial-gradient(ellipse 85% 75% at 50% 50%, ${rgba(shade, 0)} 55%, ${rgba(shade, 0.55)} 100%)`,
          1,
        )}
      />
    </>
  );
}
