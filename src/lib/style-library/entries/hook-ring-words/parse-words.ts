/** The three words, one per line. Blank lines are skipped and anything past three is ignored. */
export function parseRelayWords(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3);
}

/** The recipe's word size, scaled from 230 on a 1920 frame to a 1080 one. */
export const WORD_SIZE = 130;
/** Room for a word across the frame, keeping about 80 px each side. */
const MAX_WIDTH = 920;
/** Inter at 800 with tight tracking runs about 0.6 em a character. */
const EM_PER_CHAR = 0.6;

/** The word size that keeps the longest word inside the frame. */
export function fitWordSize(words: readonly string[]): number {
  const longest = Math.max(1, ...words.map((w) => w.length));
  return Math.min(WORD_SIZE, Math.floor(MAX_WIDTH / (longest * EM_PER_CHAR)));
}
