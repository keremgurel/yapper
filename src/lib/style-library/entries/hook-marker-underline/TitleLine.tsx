import { blurRise } from "../../shared/blur-rise";
import { MarkerStroke } from "./MarkerStroke";
import type { TitleToken } from "./title-layout";

/**
 * One line of the title, risen out of soft focus by `progress`. The rise and
 * blur are the recipe's 36 px and 8 px at 118 px type, kept as fractions of
 * the size. The marked words are set in italic, as in the recipe, with the
 * marker behind them.
 */
export function TitleLine({
  tokens,
  size,
  progress,
  draw,
  markerColor,
}: {
  tokens: TitleToken[];
  size: number;
  progress: number;
  draw: number;
  markerColor: string;
}) {
  const rise = blurRise(progress, 0.305 * size, 0.068 * size);
  return (
    <div
      style={{
        ...rise,
        display: "block",
        opacity: Math.min(1, progress * 1.4),
        whiteSpace: "nowrap",
      }}
    >
      {tokens.map((token, i) => (
        <span key={i}>
          {i > 0 ? " " : null}
          {token.marked ? (
            <span
              style={{
                position: "relative",
                display: "inline-block",
                fontStyle: "italic",
                zIndex: 0,
              }}
            >
              {token.text}
              <MarkerStroke progress={draw} color={markerColor} />
            </span>
          ) : (
            token.text
          )}
        </span>
      ))}
    </div>
  );
}
