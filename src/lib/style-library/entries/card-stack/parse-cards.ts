export interface StackCardText {
  title: string;
  detail: string;
}

export const MAX_CARDS = 7;

/** One card per line, `title | detail`. Blank lines are skipped and anything past seven is dropped. */
export function parseCards(text: string): StackCardText[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_CARDS)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { title: title.trim(), detail: rest.join("|").trim() };
    })
    .filter((card) => card.title.length > 0);
}
