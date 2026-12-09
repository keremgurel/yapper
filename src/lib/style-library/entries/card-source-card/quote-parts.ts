export interface QuoteParts {
  before: string;
  marked: string;
  after: string;
}

/**
 * The quote split around the highlighted phrase, matched without regard to
 * case. When the phrase is empty or not in the quote nothing is marked.
 */
export function splitQuote(quote: string, phrase: string): QuoteParts {
  const wanted = phrase.trim();
  const at = wanted ? quote.toLowerCase().indexOf(wanted.toLowerCase()) : -1;
  if (at < 0) return { before: quote, marked: "", after: "" };
  return {
    before: quote.slice(0, at),
    marked: quote.slice(at, at + wanted.length),
    after: quote.slice(at + wanted.length),
  };
}

/** Headline and quote sizes: big for short text, a step down for long. */
export const headlineSize = (text: string): number =>
  text.length <= 48 ? 64 : text.length <= 70 ? 56 : 50;

export const quoteSize = (text: string): number =>
  text.length <= 100 ? 46 : text.length <= 130 ? 42 : 40;
