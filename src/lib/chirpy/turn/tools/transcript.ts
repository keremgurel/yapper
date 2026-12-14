import { record } from "../../protocol";

/**
 * read_transcript over the snapshot. Two views of the same speech:
 *
 * - sentences with timeline times, from `context.speech` (the kept words
 *   with their timeline start and end, which v2 clients send), for anchors,
 *   `until` and where to look;
 * - numbered words from `context.transcript` (the v1 view: `n:word`,
 *   `[n:word]` already cut, `(pause a-b)` kept pauses), for cuts.
 */
export interface TranscriptQuery {
  from?: number;
  to?: number;
  firstWord?: number;
  lastWord?: number;
}

interface SpokenWord {
  text: string;
  time: number;
  end: number;
}

export interface Sentence {
  text: string;
  start: number;
  end: number;
}

export function readTranscript(
  context: Record<string, unknown>,
  query: TranscriptQuery,
  maxChars: number,
): string {
  if (query.firstWord !== undefined || query.lastWord !== undefined)
    return clip(numberedWords(context, query), maxChars);
  const sentences = spokenSentences(context);
  if (!sentences.length)
    return clip(
      `No word times in this project; numbered words instead.\n${numberedWords(context, {})}`,
      maxChars,
    );
  const from = query.from ?? 0;
  const to = query.to ?? Infinity;
  const lines = sentences
    .filter((s) => s.end > from && s.start < to)
    .map((s) => `[${s.start.toFixed(2)}-${s.end.toFixed(2)}] ${s.text}`);
  return clip(
    lines.length ? lines.join("\n") : "No speech in that stretch.",
    maxChars,
  );
}

/** Kept speech in timeline order, cut at sentence ends. */
export function spokenSentences(context: Record<string, unknown>): Sentence[] {
  const words = (Array.isArray(context.speech) ? context.speech : []).filter(
    (w): w is SpokenWord =>
      record(w) &&
      typeof w.text === "string" &&
      typeof w.time === "number" &&
      typeof w.end === "number",
  );
  const sentences: Sentence[] = [];
  let current: SpokenWord[] = [];
  const flush = () => {
    if (!current.length) return;
    sentences.push({
      text: current.map((w) => w.text).join(" "),
      start: current[0].time,
      end: current.at(-1)!.end,
    });
    current = [];
  };
  words.forEach((word, index) => {
    const gap = index > 0 ? word.time - words[index - 1].end : 0;
    if (gap > 1.2) flush();
    current.push(word);
    if (/[.!?…]["”')]*$/.test(word.text) || current.length >= 40) flush();
  });
  flush();
  return sentences;
}

const TOKEN = /\[?(\d+):[^\s\]]+\]?|[([]pause [\d.]+-[\d.]+[)\]]/g;

function numberedWords(
  context: Record<string, unknown>,
  { firstWord = 0, lastWord = Infinity }: TranscriptQuery,
): string {
  const runs = (
    Array.isArray(context.transcript) ? context.transcript : []
  ).filter(
    (run): run is { mediaID: string; text: string } =>
      record(run) && typeof run.text === "string",
  );
  if (!runs.length) return "No transcript in this project.";
  const out: string[] = [];
  for (const run of runs) {
    const tokens: string[] = [];
    let inside = false;
    for (const match of run.text.matchAll(TOKEN)) {
      const number = match[1] === undefined ? undefined : Number(match[1]);
      if (number !== undefined)
        inside = number >= firstWord && number <= lastWord;
      if (inside) tokens.push(match[0]);
    }
    if (tokens.length) out.push(`mediaID ${run.mediaID}: ${tokens.join(" ")}`);
  }
  return out.length ? out.join("\n") : "No words in that range.";
}

function clip(text: string, maxChars: number): string {
  return text.length <= maxChars
    ? text
    : `${text.slice(0, maxChars)}\n… cut at ${maxChars} characters; read a narrower stretch.`;
}
