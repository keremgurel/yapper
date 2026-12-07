import { faintTextShadow, interStack } from "../../shared/ink";
import { CAPTION_ROW_PX, captionTitleSize } from "./layout";
import type { CaptionRoll } from "./orbit-motion";
import type { OrbitCardText } from "./parse-cards";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The name of the front card under the ring: a counter, the title and its
 * caption. While the ring glides, the next name rolls up through a window
 * and replaces it; while the ring holds, it holds.
 */
export function RollingCaption({
  cards,
  roll,
  top,
  highlightColor,
}: {
  cards: OrbitCardText[];
  roll: CaptionRoll;
  top: number;
  highlightColor: string;
}) {
  const rows = [roll.current, roll.next];
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        height: CAPTION_ROW_PX,
        overflow: "hidden",
        fontFamily: interStack,
        textShadow: faintTextShadow,
      }}
    >
      {rows.map((cardIndex, j) => {
        const card = cards[cardIndex];
        const offset = j - roll.roll;
        return (
          <div
            key={j}
            style={{
              position: "absolute",
              inset: 0,
              padding: "0 80px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              transform: `translateY(${(offset * CAPTION_ROW_PX).toFixed(2)}px)`,
              opacity: 1 - Math.abs(offset) * 0.9,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 24,
                maxWidth: "100%",
              }}
            >
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  fontVariantNumeric: "tabular-nums",
                  color: highlightColor,
                  flex: "none",
                }}
              >
                {`${pad(cardIndex + 1)} / ${pad(cards.length)}`}
              </span>
              <span
                style={{
                  fontSize: captionTitleSize(card.title),
                  fontWeight: 800,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.05,
                  color: "#FFFFFF",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {card.title}
              </span>
            </div>
            {card.caption ? (
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 500,
                  lineHeight: 1.2,
                  color: "rgba(255,255,255,0.78)",
                  textAlign: "center",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "100%",
                }}
              >
                {card.caption}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
