import { loadFont } from "@remotion/google-fonts/Inter";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "./sample-screen/Backdrop";
import { drift } from "./sample-screen/motion";
import { RevenueCard } from "./sample-screen/RevenueCard";
import { StatChip } from "./sample-screen/StatChip";
import { PLANS, type ScreenShape } from "./sample-screen/size";

export {
  SAMPLE_SCREEN,
  SAMPLE_SCREEN_NARROW,
  SAMPLE_SCREEN_TALL,
} from "./sample-screen/size";

// The stand-in clip that sits in a layout's picture box in previews: a
// made-up month of revenue on a dark glass card, floating on a lit stage.
// Rendered once to public/style-samples:
//   npx remotion render sample-screen ../public/style-samples/stand-in-screen.mp4
//   npx remotion render sample-screen-tall ../public/style-samples/stand-in-screen-tall.mp4
//   npx remotion render sample-screen-narrow ../public/style-samples/stand-in-screen-narrow.mp4
// No product and no real figures. It ends on a hold, never on black, so a
// preview that loops it never blinks.

const { fontFamily } = loadFont("normal", { weights: ["500", "700", "800"] });

export const SampleScreen: React.FC<{ shape?: ScreenShape }> = ({
  shape = "wide",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const plan = PLANS[shape];
  const push = 1 + 0.035 * (t / 6);
  return (
    <AbsoluteFill style={{ fontFamily, overflow: "hidden" }}>
      <Backdrop t={t} />
      <AbsoluteFill
        style={{
          transform: `scale(${push}) translateY(${drift(t, 1, 6)}px)`,
        }}
      >
        <StatChip
          rect={plan.chips[0]}
          t={t}
          delay={plan.chipsBehind ? 0 : 0.9}
          label="New subscribers"
          value="+1,204"
          tint="#5BE3A4"
          behind={
            plan.chipsBehind
              ? { angle: -6, dx: drift(t, 0, 8), dy: 0 }
              : undefined
          }
        />
        <StatChip
          rect={plan.chips[1]}
          t={t}
          delay={plan.chipsBehind ? 0.1 : 1.1}
          label="Avg. watch time"
          value="0:48"
          tint="#FFB36B"
          behind={
            plan.chipsBehind
              ? { angle: 5, dx: drift(t, 2, 8), dy: 0 }
              : undefined
          }
        />
        <RevenueCard rect={plan.hero} t={t} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
