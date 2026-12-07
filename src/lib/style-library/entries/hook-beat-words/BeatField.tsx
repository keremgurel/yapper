import { css, type Rgb } from "./mix-color";

/**
 * The full-screen field behind the column: its own colour, a wide glow in
 * the pill's hue around the pill, a cool light from the top left, and a
 * vignette. The top and bottom feathers are drawn in the live field colour,
 * so they never show an edge as the colour changes.
 */
export function BeatField({
  field,
  pill,
  hit,
  centerY,
}: {
  field: Rgb;
  pill: Rgb;
  hit: number;
  centerY: number;
}) {
  const fill = { position: "absolute", inset: 0 } as const;
  const cy = ((centerY / 1920) * 100).toFixed(1);
  return (
    <>
      <div style={{ ...fill, background: css(field) }} />
      <div
        style={{
          ...fill,
          background:
            `radial-gradient(ellipse 75% 42% at 42% ${cy}%, ${css(pill, 0.22 + 0.06 * hit)} 0%, ${css(pill, 0.07)} 45%, ${css(pill, 0)} 75%),` +
            `radial-gradient(ellipse 80% 40% at 10% 0%, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 70%)`,
        }}
      />
    </>
  );
}

export function FieldFeathers({ field }: { field: Rgb }) {
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 380,
          background: `linear-gradient(${css(field)} 30%, ${css(field, 0)})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 420,
          background: `linear-gradient(${css(field, 0)}, ${css(field)} 62%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 85% 70% at 50% 50%, rgba(2,3,6,0) 42%, rgba(2,3,6,0.5) 100%)",
        }}
      />
    </>
  );
}
