export interface ListItemText {
  label: string;
  detail: string;
}

export const MAX_ITEMS = 7;

/** One item per line, `label | detail`. Blank lines are skipped and anything past seven is dropped. */
export function parseItems(text: string): ListItemText[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split("|");
      return { label: label.trim(), detail: rest.join("|").trim() };
    })
    .filter((item) => item.label.length > 0)
    .slice(0, MAX_ITEMS);
}
