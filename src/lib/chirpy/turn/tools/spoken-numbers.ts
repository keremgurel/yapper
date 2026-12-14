/**
 * Numbers as the creator says them, so block text can be checked against the
 * speech: digits ("412", "$2,163", "61%", "1k") and number words ("three",
 * "twenty five", "ten thousand"), all reduced to plain numbers as strings.
 */

const UNITS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
  tenth: 10,
  once: 1,
  twice: 2,
  dozen: 12,
};
const TENS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};
const SCALES: Record<string, number> = {
  hundred: 100,
  thousand: 1_000,
  million: 1_000_000,
  billion: 1_000_000_000,
};
const SUFFIX: Record<string, number> = { k: 1_000, m: 1_000_000, b: 1e9 };

const DIGITS = /\d[\d,]*(?:\.\d+)?(?:\s?[kmb]\b)?/gi;

const plain = (value: number) => String(Number(value.toFixed(4)));

/** "twenty" + "five", "two hundred" + "twelve". */
const addsOn = (current: number, value: number) =>
  (current % 100 >= 20 && current % 10 === 0 && value < 10) ||
  (current >= 100 && current % 100 === 0 && value < 100);

/** The numbers written in a piece of text, as plain number strings. */
export function numbersIn(text: string): string[] {
  return [...text.matchAll(DIGITS)].map((match) => {
    const raw = match[0].replace(/,/g, "").toLowerCase();
    const suffix = raw.at(-1)!;
    const scale = SUFFIX[suffix];
    const value = Number(scale ? raw.slice(0, -1).trim() : raw);
    return plain(scale ? value * scale : value);
  });
}

/** Every number the speech says, in digits or in words. */
export function spokenNumbers(texts: string[]): Set<string> {
  const found = new Set<string>();
  for (const text of texts) {
    for (const number of numbersIn(text)) found.add(number);
    let current: number | undefined;
    const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
    for (const word of words) {
      const value = UNITS[word] ?? TENS[word];
      if (value !== undefined) {
        current =
          current !== undefined && addsOn(current, value)
            ? current + value
            : value;
      } else if (SCALES[word] && current !== undefined) {
        current *= SCALES[word];
      } else if (SCALES[word]) {
        current = SCALES[word];
      } else if (word !== "and") {
        current = undefined;
        continue;
      }
      if (current !== undefined) found.add(plain(current));
    }
  }
  return found;
}
