/**
 * `@yapper/block-kit`: everything a block Chirpy writes may import. It is the
 * same runtime the library's own blocks draw with, so a written block moves
 * on the editor's clock, sits in the 1080 x 1920 design frame and uses the
 * library's type and easing. The style host hands it to a written block's
 * factory as `require("@yapper/block-kit")`; nothing else is reachable.
 */
export { Fragment, useMemo } from "react";
export { DESIGN_FRAME, DesignFrame } from "../runtime/design-frame";
export { presence, reveal } from "../runtime/presence";
export { springAt, type SpringConfig } from "../runtime/spring";
export {
  clamp01,
  cubicBezier,
  easeInCubic,
  easeOutSettle,
  easeOvershoot,
  lerp,
  ramp,
  stagger,
} from "../runtime/easing";
export { useStyleClock, type StyleClock } from "../runtime/style-runtime";
export { ink, interStack, faintTextShadow } from "../shared/ink";
export { rgba } from "../shared/rgba";
export { mixHex } from "../shared/mix-hex";
export { blurRise } from "../shared/blur-rise";
