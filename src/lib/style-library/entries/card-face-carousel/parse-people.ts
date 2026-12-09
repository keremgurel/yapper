/** One testimonial: who said it and what they said. */
export interface Person {
  name: string;
  quote: string;
  initials: string;
}

export const MAX_PEOPLE = 5;

/** Up to two letters from the first and last word of a name, like DK for Dana K. */
export function initialsOf(name: string): string {
  const words = name.split(/\s+/).filter((w) => /\p{L}/u.test(w));
  if (words.length === 0) return "";
  const first = words[0].match(/\p{L}/u)?.[0] ?? "";
  const last =
    words.length > 1
      ? (words[words.length - 1].match(/\p{L}/u)?.[0] ?? "")
      : "";
  return (first + last).toUpperCase();
}

/** One person per line, written `Name | quote`. A line without a bar is a quote with no name. */
export function parsePeople(text: string): Person[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_PEOPLE)
    .map((line) => {
      const bar = line.indexOf("|");
      const name = bar < 0 ? "" : line.slice(0, bar).trim();
      const quote = (bar < 0 ? line : line.slice(bar + 1)).trim();
      return { name, quote, initials: initialsOf(name) };
    })
    .filter((p) => p.quote.length > 0);
}
