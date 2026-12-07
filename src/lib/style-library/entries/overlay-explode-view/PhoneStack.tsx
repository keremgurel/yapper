import type { Camera, StackBeats } from "./explode-motion";
import { PERSPECTIVE } from "./explode-motion";
import { LayerSlab } from "./LayerSlab";
import type { ScenePalette } from "./palette";
import { PAGE, PHONE_LAYERS } from "./phone-layers";
import { PhoneBody } from "./PhoneBody";

/**
 * The drawn phone in 3D: laid flat on the table by the camera, its rising
 * layers lifted to their heights, every layer drawn bottom first.
 */
export function PhoneStack({
  camera,
  beats,
  lifts,
  rising,
  palette,
}: {
  camera: Camera;
  beats: StackBeats;
  /** Height of every layer, 0..1, by layer index. */
  lifts: readonly number[];
  rising: readonly number[];
  palette: ScenePalette;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        perspective: PERSPECTIVE,
        perspectiveOrigin: "540px 960px",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 540 - PAGE.width / 2,
          top: 960 - PAGE.height / 2,
          width: PAGE.width,
          height: PAGE.height,
          transformStyle: "preserve-3d",
          transform: `translate(${camera.cx.toFixed(2)}px, ${(camera.cy + beats.thud - beats.crouch).toFixed(2)}px) scale(${camera.s.toFixed(4)}) rotateX(${camera.rx.toFixed(3)}deg) rotateZ(${camera.rz.toFixed(3)}deg)`,
        }}
      >
        <PhoneBody palette={palette} beats={beats} rising={rising} />
        {PHONE_LAYERS.map((layer, i) => (
          <LayerSlab
            key={layer.face}
            layer={layer}
            lift={lifts[i] ?? 0}
            palette={palette}
          />
        ))}
      </div>
    </div>
  );
}
