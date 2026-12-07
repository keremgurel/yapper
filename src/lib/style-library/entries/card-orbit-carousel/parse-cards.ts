export interface OrbitCardText {
  title: string;
  caption: string;
}

export const MIN_CARDS = 3;
export const MAX_CARDS = 8;

/**
 * One card per line, `title | caption`. Blank lines are skipped, anything
 * past eight is dropped, and fewer than three draws nothing because two cards
 * do not make a ring.
 */
export function parseOrbitCards(text: string): OrbitCardText[] {
  const cards = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { title: title.trim(), caption: rest.join("|").trim() };
    })
    .filter((card) => card.title.length > 0)
    .slice(0, MAX_CARDS);
  return cards.length >= MIN_CARDS ? cards : [];
}
