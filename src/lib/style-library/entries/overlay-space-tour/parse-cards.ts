export interface TourCardText {
  title: string;
  detail: string;
}

export const MAX_CARDS = 5;

/** One card per line, `title | detail`. Blank lines are skipped and anything past five is dropped. */
export function parseCards(text: string): TourCardText[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { title: title.trim(), detail: rest.join("|").trim() };
    })
    .filter((card) => card.title.length > 0)
    .slice(0, MAX_CARDS);
}
