import { DESIGN_FRAME } from "../../runtime/design-frame";

/** A rectangle on the design frame, in pixels from its top left. */
export interface FrameBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The take in a box: cropped to fill it, with the point kept in view. */
export interface TakeBoxSpec {
  box: FrameBox;
  /** Corner rounding in pixels. */
  radius: number;
  /** 0 keeps the left or top of the take in view, 1 the right or bottom. */
  focusX: number;
  focusY: number;
  /** 1 fills the box. Higher crops closer. */
  zoom: number;
}

/** A box for a clip or picture, filled by one of the style's slots. */
export interface SlotBoxSpec {
  /** The slot of the style that fills this box. */
  slot: string;
  box: FrameBox;
  radius: number;
  /** Drawn under the take, as a screen recording under a face cam is. */
  behindTake: boolean;
}

/**
 * A layout as boxes: where the take sits and where each clip or picture goes.
 * The component draws from it and the Mac editor's plan is compiled from it,
 * so the two cannot drift apart.
 */
export interface LayoutBoxes {
  take: TakeBoxSpec;
  slots: SlotBoxSpec[];
}

export const FULL_FRAME: FrameBox = {
  left: 0,
  top: 0,
  width: DESIGN_FRAME.width,
  height: DESIGN_FRAME.height,
};
