/** Past six the list stops reading as one sentence and starts reading as a menu. */
export const MAX_WORDS = 6;

/** One word or short phrase per line, blanks dropped, at most six. */
export function parseWords(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_WORDS);
}
