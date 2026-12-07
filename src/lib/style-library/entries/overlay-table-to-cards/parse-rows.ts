export interface ChecklistRow {
  title: string;
  /** The short tag after a vertical bar, shown at the row's end and on the card. */
  tag: string;
}

export const MIN_ROWS = 3;
export const MAX_ROWS = 5;

/** One row per line, `title | tag`. Blank lines are skipped and anything past five is dropped. */
export function parseRows(text: string): ChecklistRow[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { title: title.trim(), tag: rest.join("|").trim() };
    })
    .filter((row) => row.title.length > 0)
    .slice(0, MAX_ROWS);
}
