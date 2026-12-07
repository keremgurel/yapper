export interface FlipCardText {
  label: string;
  result: string;
}

export const MAX_CARDS = 4;

/** One card per line, `label | result`. Lines without a result are skipped, and anything past four is dropped. */
export function parseFlipCards(text: string): FlipCardText[] {
  return text
    .split("\n")
    .map((line) => {
      const [label, ...rest] = line.split("|");
      return { label: label.trim(), result: rest.join("|").trim() };
    })
    .filter((card) => card.label.length > 0 && card.result.length > 0)
    .slice(0, MAX_CARDS);
}
