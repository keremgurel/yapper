import { LOOK } from "./look";
import type { Half } from "./timing";

interface Props {
  half: Half;
  /** Seconds into this half. */
  t: number;
  /** Seconds the full strip width stands for, the same for both halves. */
  span: number;
  before: boolean;
}

/**
 * The take as a strip of word blocks along the bottom, the way the timeline
 * shows it: before the edit the parts the technique cuts are red, after it
 * the strip is as long as what is left, so a cut shows as a shorter strip.
 */
export const EditStrip: React.FC<Props> = ({ half, t, span, before }) => {
  const width = 468;
  const x = (s: number) => (s / span) * width;
  const end = half.words.at(-1)?.end ?? 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 36,
        bottom: 34,
        width,
        height: 34,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          height: 34,
          width: x(end + 0.2),
          borderRadius: 7,
          backgroundColor: "rgba(255,255,255,0.14)",
        }}
      />
      {half.words.map((w) => {
        const cut = before && w.word.cut;
        const changed =
          !before && (w.word.moved || w.word.fast || w.word.punch);
        return (
          <div
            key={`${w.index}-${w.start}`}
            style={{
              position: "absolute",
              left: x(w.start),
              top: 6,
              width: Math.max(2, x(w.end - w.start) - 2),
              height: 22,
              borderRadius: 3,
              backgroundColor: cut
                ? LOOK.cut
                : changed
                  ? LOOK.orange
                  : "rgba(255,255,255,0.78)",
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: x(Math.min(t, end + 0.2)),
          top: -5,
          width: 2,
          height: 44,
          backgroundColor: LOOK.paper,
          boxShadow: "0 0 6px rgba(0,0,0,0.6)",
        }}
      />
    </div>
  );
};
