export const MIN_SOURCES = 2;
export const MAX_SOURCES = 4;

/** One source per line. Blank lines are skipped and anything past four is dropped. */
export function parseSources(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_SOURCES);
}
