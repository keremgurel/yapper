import { lerp } from "../../runtime/easing";
import type { GradientState } from "./gradient-motion";
import type { GradientPalette, Hsl } from "./palettes";

/** The gradients are drawn on a small canvas and scaled up 4x, which softens them for free. */
export const SMALL_CANVAS = { width: 270, height: 480, scale: 4 } as const;

/** Each channel eased on its own: through HSL a sweep stays bright instead of greying out. */
export const mixHsl = (a: Hsl, b: Hsl, t: number): Hsl => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

export const hsl = ([h, s, l]: Hsl, alpha = 1): string =>
  `hsla(${h.toFixed(1)},${s.toFixed(1)}%,${l.toFixed(1)}%,${alpha})`;

export function linearCss(
  state: GradientState,
  palette: GradientPalette,
): string {
  const { progress, angleDeg, glowX, glowY } = state.linear;
  const bright = mixHsl(
    palette.linear.bright[0],
    palette.linear.bright[1],
    progress,
  );
  const middle = mixHsl(
    palette.linear.middle[0],
    palette.linear.middle[1],
    progress,
  );
  const dark = hsl(palette.linear.dark);
  return (
    `radial-gradient(ellipse 70% 60% at ${glowX.toFixed(1)}% ${glowY.toFixed(1)}%, ${hsl(bright, 0.3)}, ${hsl(bright, 0)} 70%), ` +
    `linear-gradient(${angleDeg.toFixed(2)}deg, ${hsl(bright)} 0%, ${hsl(middle)} 34%, ${dark} 78%, ${dark} 100%)`
  );
}

/** CSS takes only a length for a circle's radius, so it is worked out in pixels of the small canvas. */
export function radialCss(
  state: GradientState,
  palette: GradientPalette,
): string {
  const { progress, cx, cy, radius } = state.radial;
  const core = mixHsl(palette.radial.core[0], palette.radial.core[1], progress);
  const middle = mixHsl(
    palette.radial.middle[0],
    palette.radial.middle[1],
    progress,
  );
  const px = (radius / 100) * SMALL_CANVAS.height;
  return `radial-gradient(circle ${px.toFixed(1)}px at ${cx.toFixed(2)}% ${cy.toFixed(2)}%, ${hsl(core)} 0%, ${hsl(middle)} 36%, ${hsl(palette.radial.outer)} 100%)`;
}

/** Where the ring turns around: right of centre and above the title. */
export const RING_CENTRE = { x: 62, y: 38 } as const;

export function conicCss(
  state: GradientState,
  palette: GradientPalette,
): string {
  const [a, b, c] = palette.ring;
  return `conic-gradient(from ${state.conic.fromDeg.toFixed(2)}deg at ${RING_CENTRE.x}% ${RING_CENTRE.y}%, ${hsl(a)}, ${hsl(b)}, ${hsl(c)}, ${hsl(a)})`;
}
