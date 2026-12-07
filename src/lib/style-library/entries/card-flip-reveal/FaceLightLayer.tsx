import { faceLight } from "./flip-motion";

/**
 * Shade and the narrow band of light on one face, both driven by the face's
 * angle, so the light reads as the card turning under a lamp.
 */
export function FaceLightLayer({
  angle,
  dark,
}: {
  angle: number;
  dark: boolean;
}) {
  const light = faceLight(angle, dark);
  const at = light.bandAt;
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#000000",
          opacity: light.shade,
        }}
      />
      {light.band > 0.01 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: light.band * (dark ? 0.5 : 0.35),
            background: `linear-gradient(100deg, rgba(255,255,255,0) ${at - 12}%, rgba(255,255,255,0.9) ${at}%, rgba(255,255,255,0) ${at + 12}%)`,
          }}
        />
      ) : null}
    </>
  );
}
