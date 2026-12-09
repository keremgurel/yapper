import type { TemplateCategory } from "../templates/template";

/**
 * A template said in the Mac editor's own terms. Lengths are fractions of the
 * frame, measured from the top left, as the editor stores them. The caption
 * style and the backdrop use the same shapes as the `editor.captions.setStyle`
 * and `editor.project.setBackdrop` actions, so the app applies them through
 * the executors those actions already have.
 */
export interface NativeStylePlan {
  id: string;
  name: string;
  summary: string;
  /** The gallery shelf. See `TemplateCategory`. */
  category: TemplateCategory;
  layout: NativeLayout;
  backdrop: NativeBackdrop | null;
  captions: NativeCaptions | null;
  /** Parts of the template the editor cannot draw yet, said plainly. */
  unsupported: string[];
  /** Switches the browser offers before the look is applied. See `compileChoices`. */
  options?: NativeStyleChoice[];
  /** The look for every combination of `options`. */
  variants?: NativeStyleVariant[];
}

/** One switch of a look, offered before it is applied. Values are text. */
export interface NativeStyleChoice {
  id: string;
  label: string;
  /** `toggle` is on or off, with the values "true" and "false". */
  kind: "choice" | "toggle";
  default: string;
  choices: { value: string; label: string }[];
}

/** The look with one value set for each of its switches. */
export interface NativeStyleVariant {
  values: Record<string, string>;
  layout: NativeLayout;
  backdrop: NativeBackdrop | null;
  captions: NativeCaptions | null;
}

export interface NativeBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A box and how what it holds is shown in it, as the editor's `LayoutBox`. */
export interface NativeLayoutBox extends NativeBox {
  /** `fill` crops to cover the box, `fit` shows all of it. */
  fit: "fill" | "fit";
  /** 1 is exactly filled or fitted. Higher crops closer. */
  zoom: number;
  /** The point kept in view: 0 the left or top, 1 the right or bottom. */
  focusX: number;
  focusY: number;
  /** Rounding of the corners, as a fraction of the frame width. */
  cornerRadius: number;
}

/** A box for a clip or picture. It starts empty. */
export interface NativeLayoutLayer extends NativeLayoutBox {
  /** Drawn under the take, as a screen recording under a face cam is. */
  behindTake: boolean;
}

/** What fills the frame behind one laid-out stretch, as the editor's span background. */
export type NativeSpanBackground =
  | { kind: "blurredTake" }
  | { kind: "grid"; color: string }
  | { kind: "color"; color: string }
  /** A gradient from the editor's background library, by id. */
  | { kind: "gradient"; gradientID: string };

/**
 * Where the camera goes. `fullFrame` leaves it as every project has it today.
 * `split` draws it only inside `camera`, cropped to fill, and keeps `top` for
 * the visual. `boxes` places the take and any number of clip boxes freely.
 */
export type NativeLayout =
  | { kind: "fullFrame" }
  | {
      kind: "split";
      camera: NativeBox;
      /** 1 fills the camera box. Higher crops closer. */
      cameraZoom: number;
      /** Which part of the take stays in view: 0 the top, 1 the bottom. */
      cameraFocusY: number;
      top: NativeBox;
    }
  | {
      kind: "card";
      /** The card, in frame fractions. It runs off the bottom of the frame. */
      camera: NativeBox;
      /** Where the top of the scaled take sits, relative to the card's top, as a fraction of the frame height. */
      cameraTop: number;
      /** Rounding of the card's corners, as a fraction of the frame width. */
      cornerRadius: number;
      /** Draw the speaker's cut-out again over the card's edge. */
      popOut: boolean;
      /** The box above, where the visual is shown whole as a card. */
      visual: NativeBox;
    }
  | {
      kind: "boxes";
      take: NativeLayoutBox;
      /** In the order they are filled: the first clip added goes in the first. */
      layers: NativeLayoutLayer[];
      /** The stretch's own background. `null` shows the project's backdrop. */
      background: NativeSpanBackground | null;
    };

/** The `editor.project.setBackdrop` input. */
export interface NativeBackdrop {
  color?: string;
  preset?: "shapeGrid" | "navyGlow";
  presetColors?: string[];
}

export interface NativeCaptions {
  /** The `TextStyleInput` of `editor.captions.setStyle`. */
  style: {
    x: number;
    y: number;
    width: number;
    fontScale: number;
    font: "modern";
    color: string;
    strokeEnabled: boolean;
    backgroundEnabled: boolean;
    shadowEnabled: boolean;
  };
  wordsPerCard: number;
}

/** What is bundled with the Mac app. */
export interface NativeStyleCatalog {
  version: 1;
  templates: NativeStylePlan[];
  /** Templates left out, with the reason. */
  skipped: { id: string; reason: string }[];
}
