export const MAX_NODES = 5;

/** One app per line. Blank lines are skipped and anything past five is dropped. */
export function parseNodes(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_NODES);
}

/**
 * What goes on the tile, since there are no logos: the first letters of the
 * first two words ("Google Drive" is GD), the capitals of one camel-cased
 * word ("CapCut" is CC), otherwise the first letter.
 */
export function initials(label: string): string {
  const words = label.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (Array.from(words[0])[0] + Array.from(words[1])[0]).toUpperCase();
  }
  const word = words[0] ?? "";
  const capitals = word.match(/\p{Lu}/gu) ?? [];
  if (capitals.length >= 2 && /^\p{Lu}/u.test(word)) {
    return capitals.slice(0, 2).join("");
  }
  return (Array.from(word)[0] ?? "").toUpperCase();
}
