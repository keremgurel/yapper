import { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { techniqueByID } from "../../../src/lib/style-library/techniques/registry";
import { CaptionCard, captionGroups } from "./CaptionCard";
import { EditStrip } from "./EditStrip";
import { cutawaySpan, zoomAt } from "./framing";
import { PauseChip } from "./PauseChip";
import { PhaseBadge } from "./PhaseBadge";
import { Presenter } from "./Presenter";
import { SoundPing } from "./SoundPing";
import { loopTiming, wordAt, type Half } from "./timing";
import { TopLabel } from "./TopLabel";

export type TechniqueLoopProps = {
  previewId: string;
  techniqueId: string;
};

/**
 * A technique's before and after on the stand-in presenter: the demo line
 * plays as recorded, then as the technique leaves it, with the take as a
 * strip of word blocks along the bottom.
 */
export const TechniqueLoop: React.FC<TechniqueLoopProps> = ({
  techniqueId,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const technique = techniqueByID(techniqueId);
  if (!technique) throw new Error(`No technique ${techniqueId}`);
  const { demo } = technique;
  const timing = useMemo(() => loopTiming(demo), [demo]);
  const t = frame / fps;
  const before = t < timing.before.duration + timing.gap / 2;
  const half: Half = before ? timing.before : timing.after;
  const ht = before ? t : t - timing.before.duration - timing.gap;
  const span = Math.max(timing.before.duration, timing.after.duration);

  const current = wordAt(half, ht);
  const group = current
    ? captionGroups(half).find((g) => g.includes(current))
    : undefined;
  const next = current
    ? half.words.find((w) => w.start > current.start)
    : undefined;
  const pausing =
    current && next && ht > current.end && next.start - current.end >= 0.4
      ? next.start - current.end
      : null;

  const cut = before ? null : cutawaySpan(half);
  const cutaway = cut
    ? interpolate(
        ht,
        [cut[0], cut[0] + 0.12, cut[1] - 0.12, cut[1]],
        [0, 1, 1, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      )
    : 0;
  const zoom = before ? 1 : zoomAt(half, demo, ht);

  const firstEnd =
    half.words.find((w) => /[.!?]$/.test(w.word.text))?.end ?? half.duration;
  const hook = !before && demo.hook && ht < firstEnd + 0.4 ? demo.hook : null;
  const chapter = before
    ? undefined
    : [...half.words].reverse().find((w) => w.word.chapter && w.start <= ht);
  const sound = before
    ? undefined
    : [...half.words].reverse().find((w) => w.word.sound && w.start <= ht);
  const fast = !before && current?.word.fast && ht <= current.end + 0.05;

  return (
    <AbsoluteFill>
      <Presenter zoom={zoom} cutaway={cutaway} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.6) 100%)",
        }}
      />
      {hook && <TopLabel kind="hook" text={hook} age={ht} />}
      {chapter && (
        <TopLabel
          kind="chapter"
          text={chapter.word.chapter!}
          age={ht - chapter.start}
        />
      )}
      {sound && <SoundPing age={ht - sound.start} />}
      {pausing !== null ? (
        <PauseChip seconds={pausing} />
      ) : (
        group &&
        current && (
          <CaptionCard
            group={group}
            current={current}
            showCuts={before}
            showAccent={!before}
          />
        )
      )}
      <PhaseBadge
        before={before}
        note={fast ? `${demo.rate ?? 1.25}x` : undefined}
      />
      <EditStrip half={half} t={ht} span={span} before={before} />
    </AbsoluteFill>
  );
};
