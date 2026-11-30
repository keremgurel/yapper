import type { StyleBlock } from "../format/style-block";
import { resolveOptions } from "../format/resolve-values";
import { framedBoxes } from "../entries/layout-framed/framed-boxes";
import { framedOptions } from "../entries/layout-framed/options";
import { faceCamBoxes } from "../entries/split-face-cam/face-cam-boxes";
import { faceCamOptions } from "../entries/split-face-cam/options";
import { halfBoxes } from "../entries/split-half-and-half/half-boxes";
import { halfOptions } from "../entries/split-half-and-half/options";
import { sideBySideOptions } from "../entries/split-side-by-side/options";
import { sideBySideBoxes } from "../entries/split-side-by-side/side-by-side-boxes";
import { twoUpOptions } from "../entries/split-two-up/options";
import { twoUpBoxes } from "../entries/split-two-up/two-up-boxes";
import { DESIGN_FRAME } from "../runtime/design-frame";
import type { FrameBox } from "../shared/boxes/layout-boxes";
import { compileBoxes } from "./compile-boxes";
import { compileCard } from "./compile-card";
import type { NativeLayout } from "./native-plan";

const round = (value: number) => Math.round(value * 10_000) / 10_000;

const fractions = (box: FrameBox) => ({
  x: round(box.left / DESIGN_FRAME.width),
  y: round(box.top / DESIGN_FRAME.height),
  width: round(box.width / DESIGN_FRAME.width),
  height: round(box.height / DESIGN_FRAME.height),
});

/** The layouts drawn from boxes. Each gives its boxes for a set of options. */
function compileBoxLayout(block: StyleBlock): CompiledLayout | null {
  switch (block.styleId) {
    case "splits.face-cam": {
      const { values } = resolveOptions(faceCamOptions, block.options);
      return compileBoxes(faceCamBoxes(values), values);
    }
    case "splits.two-up": {
      const { values } = resolveOptions(twoUpOptions, block.options);
      return compileBoxes(twoUpBoxes(values), values);
    }
    case "splits.side-by-side": {
      const { values } = resolveOptions(sideBySideOptions, block.options);
      return compileBoxes(sideBySideBoxes(values), values);
    }
    case "layouts.framed": {
      const { values } = resolveOptions(framedOptions, block.options);
      return compileBoxes(framedBoxes(values), values);
    }
    default:
      return null;
  }
}

export interface CompiledLayout {
  layout: NativeLayout;
  /** The backdrop options, for `compileBackdrop`. */
  backdropOptions: Record<string, unknown> | null;
  unsupported: string[];
}

/**
 * A template's layout block in the editor's terms. The full frame is the
 * editor's own default. The half-and-half split becomes a camera box on one
 * side of the seam and a box for the visual on the other; the slot's media is
 * the creator's, so only the box is compiled. The layouts drawn from boxes go
 * through `compileBoxes`.
 */
export function compileLayout(block: StyleBlock | null): CompiledLayout | null {
  if (!block || block.styleId === "layouts.full-frame") {
    const zoom = Number(block?.options?.zoom ?? 1);
    return {
      layout: { kind: "fullFrame" },
      backdropOptions: null,
      unsupported:
        zoom > 1
          ? ["The punch-in on a full frame is set per clip by hand."]
          : [],
    };
  }
  if (block.styleId === "splits.speaker-below") return compileCard(block);
  if (block.styleId !== "splits.half-and-half") return compileBoxLayout(block);

  const { values } = resolveOptions(halfOptions, block.options);
  const boxes = halfBoxes(values);
  const unsupported: string[] = [];
  if (values.seamLine) {
    unsupported.push("The line on the seam is not in the editor yet.");
  }
  const top = block.slots?.top;
  if (top && top.styleId !== "overlays.media") {
    unsupported.push(
      `The other half holds ${top.styleId}, which the editor cannot draw yet. It stays empty for a picture or clip.`,
    );
  }
  return {
    layout: {
      kind: "split",
      camera: fractions(boxes.camera),
      cameraZoom: values.cameraZoom,
      cameraFocusY: values.cameraFocusY,
      top: fractions(boxes.visual),
    },
    backdropOptions: values,
    unsupported,
  };
}
