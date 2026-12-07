"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { AssemblingHook } from "./AssemblingHook";
import type { BigFirstWordContentSpecs } from "./content";
import { layoutHook, TEXT_WIDTH } from "./hook-layout";
import { INITIAL_SCALE, leadOpacity, lift, LIFT_PX } from "./lead-motion";
import type { BigFirstWordOptionSpecs } from "./options";
import { HookScrim } from "./HookScrim";
import { SUB_LINE_HEIGHT, SUB_SIZE, SubLine } from "./SubLine";

const EXIT_S = 0.2;
const SUB_GAP = 26;
/** Inter 500 runs about this wide per character, as a share of the size. */
const SUB_CHAR_EM = 0.5;

/**
 * An opening hook: the first word fills the frame and keeps coming closer,
 * then shrinks into its place in the line while the rest of the words are
 * pushed in around it. The hook lifts, a sub line rises under it, and it holds.
 */
export function BigFirstWord({
  options,
  content,
}: StyleProps<BigFirstWordOptionSpecs, BigFirstWordContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const layout = useMemo(
    () => layoutHook(content.hook, INITIAL_SCALE),
    [content.hook],
  );
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !layout) return null;

  const sub = content.subline.trim();
  const subLines = Math.ceil(
    (sub.length * SUB_CHAR_EM * SUB_SIZE) / TEXT_WIDTH,
  );
  const subHeight = sub ? SUB_GAP + subLines * SUB_SIZE * SUB_LINE_HEIGHT : 0;
  const total = layout.height + subHeight;
  const settledTop = options.centerY - total / 2;
  const lifted = lift(time);

  return (
    <DesignFrame style={{ opacity: shown }}>
      <HookScrim
        centerY={options.centerY}
        height={total}
        strength={leadOpacity(time)}
      />
      <AssemblingHook
        layout={layout}
        time={time}
        top={settledTop + LIFT_PX * (1 - lifted)}
        textColor={options.textColor}
        accent={options.accent}
      />
      {sub ? (
        <SubLine
          text={sub}
          top={settledTop + layout.height + SUB_GAP}
          lift={lifted}
          color={options.textColor}
        />
      ) : null}
    </DesignFrame>
  );
}
