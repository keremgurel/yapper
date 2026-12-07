/** The most title lines the block swaps between. */
export const MAX_LINES = 3;

/** One title line per line of text, blank lines dropped, three at most. */
export const parseLines = (text: string): string[] =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, MAX_LINES);
