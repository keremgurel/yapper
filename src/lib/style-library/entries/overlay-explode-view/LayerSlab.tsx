import { rgba } from "../../shared/rgba";
import { FACES } from "./faces";
import type { ScenePalette } from "./palette";
import type { PhoneLayer } from "./phone-layers";

/**
 * One layer of the phone at height `lift` (0 on the screen, 1 fully up):
 * its shadow on the screen below, a sliver of side under it, and its face.
 * The shadow slides away from the light, spreads and fades as it rises.
 */
export function LayerSlab({
  layer,
  lift,
  palette,
}: {
  layer: PhoneLayer;
  lift: number;
  palette: ScenePalette;
}) {
  const Face = FACES[layer.face];
  const z = layer.z * lift + 2;
  const h = layer.z * Math.max(0, lift);
  const raised = Math.min(1, Math.max(0, lift) * 4);
  const box = {
    position: "absolute" as const,
    left: layer.x,
    top: layer.y,
    width: layer.w,
    height: layer.h,
    borderRadius: layer.radius,
  };
  return (
    <>
      {lift > 0.01 ? (
        <div
          style={{
            ...box,
            left: layer.x + h * 0.18,
            top: layer.y + h * 0.26,
            background: rgba(palette.shadow, 0.3),
            filter: `blur(${(10 + h * 0.09).toFixed(1)}px)`,
            opacity: Math.min(1, lift * 1.5) * (0.8 - h / 1400),
            transform: "translateZ(1px)",
          }}
        />
      ) : null}
      {raised > 0.02 ? (
        <div
          style={{
            ...box,
            background: palette.layerEdge,
            transform: `translateZ(${Math.max(1, z - 8).toFixed(2)}px)`,
          }}
        />
      ) : null}
      <div
        style={{
          ...box,
          overflow: "hidden",
          transform: `translateZ(${z.toFixed(2)}px)`,
          boxShadow:
            raised > 0.02
              ? `0 0 0 2px ${rgba("#FFFFFF", 0.9 * raised)}`
              : undefined,
        }}
      >
        <Face palette={palette} />
      </div>
    </>
  );
}
