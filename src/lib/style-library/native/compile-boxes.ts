import { DESIGN_FRAME } from "../runtime/design-frame";
import type { FrameBox, LayoutBoxes } from "../shared/boxes/layout-boxes";
import type { CompiledLayout } from "./compile-layout";
import type { NativeBox, NativeSpanBackground } from "./native-plan";

const round = (value: number) => Math.round(value * 10_000) / 10_000;

/** The editor rounds corners by at most a fifth of the frame's width. */
const MAX_CORNER = 0.2;

const fractions = (box: FrameBox): NativeBox => ({
  x: round(box.left / DESIGN_FRAME.width),
  y: round(box.top / DESIGN_FRAME.height),
  width: round(box.width / DESIGN_FRAME.width),
  height: round(box.height / DESIGN_FRAME.height),
});

const corner = (radius: number) =>
  round(Math.min(MAX_CORNER, Math.max(0, radius / DESIGN_FRAME.width)));

/**
 * The shared backdrop options as one stretch's own background, so a layout
 * made of boxes does not change the backdrop of the rest of the video.
 */
function compileBackground(options: Record<string, unknown>): {
  background: NativeSpanBackground;
  unsupported: string[];
} {
  const color = String(options.backdropColor ?? "#0A0A0A").toUpperCase();
  switch (options.backdrop) {
    case "frosted":
      return { background: { kind: "blurredTake" }, unsupported: [] };
    case "glow":
      return {
        background: { kind: "gradient", gradientID: "midnight" },
        unsupported: [],
      };
    case "dots":
      return { background: { kind: "grid", color }, unsupported: [] };
    case "color":
      return { background: { kind: "color", color }, unsupported: [] };
    default:
      return {
        background: { kind: "color", color },
        unsupported: [
          `The ${String(options.backdrop)} backdrop is a flat colour in the editor until a picture is chosen there.`,
        ],
      };
  }
}

/**
 * A layout drawn from boxes, in the editor's terms: the take box, an empty
 * box for every slot, and the backdrop as the stretch's own background. What
 * goes in a slot is the creator's, so only the box is compiled.
 */
export function compileBoxes(
  boxes: LayoutBoxes,
  options: Record<string, unknown>,
): CompiledLayout {
  const { background, unsupported } = compileBackground(options);
  return {
    layout: {
      kind: "boxes",
      take: {
        ...fractions(boxes.take.box),
        fit: "fill",
        zoom: boxes.take.zoom,
        focusX: boxes.take.focusX,
        focusY: boxes.take.focusY,
        cornerRadius: corner(boxes.take.radius),
      },
      layers: boxes.slots.map((slot) => ({
        ...fractions(slot.box),
        fit: "fill",
        zoom: 1,
        focusX: 0.5,
        focusY: 0.5,
        cornerRadius: corner(slot.radius),
        behindTake: slot.behindTake,
      })),
      background,
    },
    // The background travels with the layout, so the project's is left alone.
    backdropOptions: null,
    unsupported,
  };
}
