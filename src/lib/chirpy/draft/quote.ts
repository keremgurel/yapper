import type { DraftSentence } from "./input";

/**
 * Finding a quote the model gave in the creator's own words. Matching is on
 * words lowercased with punctuation dropped, the way the Mac's
 * `TranscriptSentence.tokens` are made, so a dropped comma or a curly
 * apostrophe never sinks a good quote, and an invented word always does.
 */

export function tokens(text: string): string[] {
  return text
    .split(/\s+/)
    .map((word) =>
      word
        .toLowerCase()
        .replace(/[‘’]/g, "'")
        .replace(/[^\p{L}\p{N}%$']/gu, ""),
    )
    .filter(Boolean);
}

/** Where `needle` starts inside `haystack` as whole words, or -1. */
function wordIndex(haystack: string[], needle: string[]): number {
  if (!needle.length || needle.length > haystack.length) return -1;
  outer: for (
    let start = 0;
    start + needle.length <= haystack.length;
    start++
  ) {
    for (let offset = 0; offset < needle.length; offset++) {
      if (haystack[start + offset] !== needle[offset]) continue outer;
    }
    return start;
  }
  return -1;
}

/** The longest quote kept, in words; the Mac quotes the same at most. */
export const QUOTE_WORDS = 14;

/**
 * The sentence `quote` is really in: the one the model named when it is
 * there, otherwise the only other sentence that holds it (a model off by one
 * still quoted the right words). Null when the words are not the creator's.
 */
export function locateQuote(
  sentences: readonly DraftSentence[],
  claimed: number,
  quote: string,
): number | null {
  const needle = tokens(quote);
  if (!needle.length || needle.length > QUOTE_WORDS) return null;
  if (
    Number.isInteger(claimed) &&
    sentences[claimed] &&
    wordIndex(tokens(sentences[claimed].text), needle) >= 0
  )
    return claimed;
  const holders = sentences
    .map((sentence, index) =>
      wordIndex(tokens(sentence.text), needle) >= 0 ? index : -1,
    )
    .filter((index) => index >= 0);
  return holders.length === 1 ? holders[0] : null;
}
