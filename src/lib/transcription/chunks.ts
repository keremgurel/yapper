import type { AsrResult } from "@/lib/transcription/providers";

export interface TimedAsrChunk extends AsrResult {
  offset: number;
  duration: number;
}

/**
 * Joins overlapping ASR passes without duplicating the words in the overlap.
 *
 * Each pass owns the half of an overlap nearest its centre. A second recovery
 * pass then restores a word heard by only one side of a seam, provided no other
 * word already occupies that moment. This is what lets chunking protect long
 * takes without recreating the old "word vanished at 6:00" failure.
 */
export function mergeAsrChunks(chunks: TimedAsrChunk[]): AsrResult {
  const ordered = [...chunks].sort((left, right) => left.offset - right.offset);
  if (ordered.length === 0) return { words: [], heardSec: 0 };

  const shifted = ordered.map((chunk) => ({
    ...chunk,
    words: chunk.words.map((word) => ({
      ...word,
      start: word.start + chunk.offset,
      end: word.end + chunk.offset,
    })),
  }));

  const owned = shifted.flatMap((chunk, index) => {
    const left =
      index === 0
        ? -Infinity
        : (chunk.offset +
            shifted[index - 1]!.offset +
            shifted[index - 1]!.duration) /
          2;
    const right =
      index === shifted.length - 1
        ? Infinity
        : (chunk.offset + chunk.duration + shifted[index + 1]!.offset) / 2;
    return chunk.words.filter((word) => {
      const at = midpoint(word);
      return at >= left && at < right;
    });
  });

  // Only the non-owning half of each overlap needs a second look.
  // Index additions immediately so later passes see recovered words too.
  const merged = [...owned];
  const owners = new Set(owned);
  const byToken = new Map<string, typeof owned>();
  function remember(word: (typeof owned)[number], token: string) {
    const list = byToken.get(token);
    if (list) list.push(word);
    else byToken.set(token, [word]);
  }
  for (const word of owned) remember(word, normalize(word.text));
  for (const candidate of shifted.flatMap((chunk) => chunk.words)) {
    if (owners.has(candidate)) continue;
    const token = normalize(candidate.text);
    if (!token) continue;
    if (
      byToken
        .get(token)
        ?.some(
          (word) =>
            Math.min(word.end, candidate.end) -
              Math.max(word.start, candidate.start) >=
              Math.min(word.end - word.start, candidate.end - candidate.start) *
                0.5 &&
            Math.min(word.end, candidate.end) >
              Math.max(word.start, candidate.start),
        )
    ) {
      continue;
    }
    const padding = Math.max(
      0.08,
      Math.min(0.22, (candidate.end - candidate.start) * 0.45),
    );
    if (
      !merged.some(
        (word) =>
          midpoint(word) >= candidate.start - padding &&
          midpoint(word) <= candidate.end + padding,
      )
    ) {
      merged.push(candidate);
      remember(candidate, token);
    }
  }

  merged.sort(
    (left, right) => left.start - right.start || left.end - right.end,
  );
  return {
    words: merged,
    heardSec: Math.max(
      ...shifted.map((chunk) => chunk.offset + chunk.heardSec),
    ),
  };
}

function midpoint(word: { start: number; end: number }): number {
  return (word.start + word.end) / 2;
}

function normalize(text: string): string {
  return text.toLocaleLowerCase().replace(/[^\p{L}\p{N}']/gu, "");
}
