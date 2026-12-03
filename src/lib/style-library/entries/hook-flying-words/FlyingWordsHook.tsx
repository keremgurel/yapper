"use client";

import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";
import type { FlyingWordsContentSpecs } from "./content";
import { HookTitle } from "./HookTitle";
import type { FlyingWordsOptionSpecs } from "./options";
import { WordTunnel } from "./WordTunnel";

const ENTER_S = 0.25;
const EXIT_S = 0.2;
const CX = 540;

/**
 * An opening hook: the take darkens, the hook holds still in the middle and
 * a tunnel of words flies past behind it. The words are background, so they
 * dim to half halfway through their pass and to a fifth near the hook.
 */
export function FlyingWordsHook({
  options,
  content,
}: StyleProps<FlyingWordsOptionSpecs, FlyingWordsContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const shown = presence(time, durationS, ENTER_S, EXIT_S);
  if (shown <= 0) return null;
  const cy = options.titleY;
  const breathe = 0.82 + 0.14 * Math.sin((time / options.passS) * Math.PI * 2);

  return (
    <DesignFrame style={{ opacity: shown }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 80% 60% at 50% ${(cy / 1920) * 100}%, ${rgba("#060914", options.scrim * 0.85)}, ${rgba("#060914", Math.min(1, options.scrim * 1.12))})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: CX - 460,
          top: cy - 520,
          width: 920,
          height: 1040,
          borderRadius: "50%",
          opacity: breathe,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(options.accent, 0.32)} 0%, ${rgba(options.accent, 0.1)} 38%, ${rgba(options.accent, 0)} 70%)`,
        }}
      />
      <WordTunnel
        keywords={content.keywords}
        accent={options.accent}
        passS={options.passS}
        cx={CX}
        cy={cy}
      />
      {content.title ? (
        <HookTitle text={content.title} size={options.titleSize} y={cy} />
      ) : null}
    </DesignFrame>
  );
}
