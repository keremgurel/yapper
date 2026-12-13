import { LOOK } from "./look";
import type { Half, TimedWord } from "./timing";

/** Up to three words a card, never across a sentence, as captions are cut. */
export function captionGroups(half: Half): TimedWord[][] {
  const groups: TimedWord[][] = [];
  for (const word of half.words) {
    const last = groups.at(-1);
    if (!last || last.length === 3 || word.opens) groups.push([word]);
    else last.push(word);
  }
  return groups;
}

interface Props {
  group: TimedWord[];
  current: TimedWord;
  /** Before the edit: words the technique cuts are struck through in red. */
  showCuts: boolean;
  /** After the edit: a card holding an accent word turns the accent colour. */
  showAccent: boolean;
}

/** The caption card for the words being said. */
export const CaptionCard: React.FC<Props> = ({
  group,
  current,
  showCuts,
  showAccent,
}) => {
  const accent = showAccent && group.some((w) => w.word.accent);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "62%",
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "0 12px",
        padding: "0 36px",
        fontFamily: LOOK.font,
        fontWeight: 800,
        fontSize: 40,
        lineHeight: 1.15,
        textShadow: "0 2px 12px rgba(0,0,0,0.65)",
      }}
    >
      {group.map((w) => {
        const struck = showCuts && w.word.cut;
        const said = w.start <= current.start;
        return (
          <span
            key={`${w.index}-${w.start}`}
            style={{
              color: struck ? LOOK.cut : accent ? LOOK.accent : LOOK.paper,
              opacity: said ? 1 : 0.45,
              textDecoration: struck ? "line-through" : "none",
              textDecorationThickness: 4,
            }}
          >
            {w.word.text}
          </span>
        );
      })}
    </div>
  );
};
