import type { CSSProperties, ReactNode } from "react";
import { rgba } from "../../shared/rgba";
import { Caret } from "./Caret";

interface Props {
  /** The whole take being laid out, typed or not. */
  text: string;
  /** Characters of it on screen. */
  shown: number;
  /** Characters from the start that are the stem; the rest is the ending. */
  keep: number;
  caret: boolean;
  /** Sweep the highlight under the ending. */
  corrected: boolean;
  /** 0..1, eased, how far the highlight has swept. */
  highlight: number;
  accent: string;
}

/**
 * The line as typed so far. The whole take is laid out from the start, with
 * the untyped part hidden, so the browser wraps each word where it will end
 * up and nothing reflows as characters arrive. Words never break inside.
 */
export function TypedLine(props: Props) {
  const { text, shown, caret, accent } = props;
  const out: ReactNode[] = [];
  let at = 0;
  for (const token of text.split(/(\s+)/)) {
    if (!token) continue;
    const start = at;
    at += token.length;
    if (/^\s+$/.test(token)) {
      out.push(
        <span key={start} style={band(props, start, at)}>
          {token}
        </span>,
      );
      continue;
    }
    const visible = Math.max(0, Math.min(token.length, shown - start));
    const gap = (/^\s*/.exec(text.slice(at)) ?? [""])[0].length;
    /**
     * The caret sits after the last typed letter. Just after a space it stays
     * on this word's line, one space on, so it never jumps to a line the next
     * word has not reached yet.
     */
    const inWord =
      (shown > start && shown <= at) || (shown === 0 && start === 0);
    const afterSpace = gap > 0 && shown === at + gap;
    out.push(
      <span
        key={start}
        style={{
          whiteSpace: "nowrap",
          ...band(props, start, at),
        }}
      >
        {token.slice(0, visible)}
        {caret && (inWord || afterSpace) ? (
          <Caret color={accent} afterSpace={afterSpace} />
        ) : null}
        {visible < token.length ? (
          <span style={{ visibility: "hidden" }}>{token.slice(visible)}</span>
        ) : null}
      </span>,
    );
  }
  return <>{out}</>;
}

/**
 * The highlight under one run of the ending, a word or the space between two,
 * swept left to right through the ending as a whole: each run fills in its
 * share of the characters. A space that ends a line collapses, and its piece
 * of the band goes with it.
 */
function band(
  { text, keep, corrected, highlight, accent }: Props,
  start: number,
  end: number,
): CSSProperties | undefined {
  if (!corrected || start < keep) return undefined;
  const total = Math.max(1, text.length - keep);
  const reach = highlight * total + keep;
  const fill = Math.min(1, Math.max(0, (reach - start) / (end - start)));
  if (fill <= 0) return undefined;
  const ink = rgba(accent, 0.8);
  return {
    backgroundImage: `linear-gradient(${ink}, ${ink})`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "0 0.66em",
    backgroundSize: `${(fill * 100).toFixed(2)}% 0.36em`,
  };
}
