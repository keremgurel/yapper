/** Three to seven read best. Two still play; one has nothing to step to. */
export const MIN_WORDS = 2;
/** Past seven, viewers stop reading and start waiting. */
export const MAX_WORDS = 7;

/** One word or short phrase per line, at most seven. */
export function parseWords(text: string): string[] {
  const words = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_WORDS);
  return words.length >= MIN_WORDS ? words : [];
}

/** The word on row `index` of a column that repeats the list above and below it. */
export const wordAt = (words: readonly string[], index: number): string =>
  words[((index % words.length) + words.length) % words.length];
