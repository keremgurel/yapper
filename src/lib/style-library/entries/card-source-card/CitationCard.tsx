import { blurRise } from "../../shared/blur-rise";
import { CardHeader } from "./CardHeader";
import { HighlightedQuote } from "./HighlightedQuote";
import { CARD_PAD, CARD_RADIUS, PAPER, paperShadow } from "./paper";
import { headlineSize, quoteSize, type QuoteParts } from "./quote-parts";
import { RISE_PX, type CardPose } from "./source-motion";

const line = (p: number) => ({ ...blurRise(p, 26, 8), display: "block" });

/**
 * The front card: paper with the publisher row, a bold headline, a rule and
 * the quote with its marked phrase. It rises tipped back toward the camera
 * and settles flat; its lines come up in reading order.
 */
export function CitationCard({
  pose,
  reveal,
  publisher,
  date,
  headline,
  quote,
  highlight,
  accent,
}: {
  pose: CardPose;
  reveal: [number, number, number];
  publisher: string;
  date: string;
  headline: string;
  quote: QuoteParts;
  highlight: number;
  accent: string;
}) {
  const quoteText = quote.before + quote.marked + quote.after;
  const lift = Math.min(1, pose.rise / RISE_PX + Math.abs(pose.tiltXDeg) / 34);
  return (
    <div
      style={{
        position: "relative",
        transformOrigin: "50% 100%",
        opacity: pose.opacity,
        transform: [
          `translateY(${pose.rise.toFixed(2)}px)`,
          `rotateX(${pose.tiltXDeg.toFixed(3)}deg)`,
          `rotate(${pose.tiltZDeg.toFixed(3)}deg)`,
          `scale(${pose.scale.toFixed(4)})`,
        ].join(" "),
        filter: pose.blur > 0.3 ? `blur(${pose.blur.toFixed(2)}px)` : undefined,
        borderRadius: CARD_RADIUS,
        background: `linear-gradient(180deg, ${PAPER.face} 0%, ${PAPER.faceLow} 100%)`,
        boxShadow: paperShadow(lift),
        padding: `${CARD_PAD.top}px ${CARD_PAD.x}px ${CARD_PAD.bottom}px`,
      }}
    >
      <CardHeader publisher={publisher} date={date} style={line(reveal[0])} />
      <div
        style={{
          ...line(reveal[1]),
          marginTop: 34,
          fontSize: headlineSize(headline),
          fontWeight: 800,
          lineHeight: 1.06,
          letterSpacing: "-0.04em",
          color: PAPER.ink,
          textWrap: "balance",
        }}
      >
        {headline}
      </div>
      {quoteText ? (
        <div style={{ ...line(reveal[2]), marginTop: 32 }}>
          <div
            style={{ height: 2, background: PAPER.rule, marginBottom: 28 }}
          />
          <HighlightedQuote
            parts={quote}
            size={quoteSize(quoteText)}
            highlight={highlight}
            accent={accent}
            style={{}}
          />
        </div>
      ) : null}
    </div>
  );
}
