import { rgba } from "../../shared/rgba";

/**
 * The typewriter caret: a rounded bar in the accent colour, 0.06em wide and
 * 0.98em tall as in the recipe. It takes no width, so the line never moves
 * when it appears or goes, and it is mounted only while on: the recipe's
 * point is that a caret left at a trace of opacity spoils the closing still.
 */
export function Caret({
  color,
  afterSpace = false,
}: {
  color: string;
  /** Stands one space to the right, for a caret that has just typed a space at the end of a word. */
  afterSpace?: boolean;
}) {
  return (
    <span style={{ position: "relative" }}>
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: afterSpace ? "0.29em" : "0.03em",
          top: "0.115em",
          width: "0.06em",
          height: "0.98em",
          borderRadius: "0.03em",
          background: color,
          boxShadow: `0 0 0.12em ${rgba(color, 0.45)}`,
        }}
      />
    </span>
  );
}
