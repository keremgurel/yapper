import type { DraftInput } from "./input";
import { locateQuote } from "./quote";

/**
 * What the route answers for each picked look. A look the model got wrong is
 * left out, and the Mac keeps the line it already wrote for it.
 */

export interface DraftMoment {
  /** Index into the request's sentences. */
  sentence: number;
  /** The creator's words, as the model quoted them. */
  quote: string;
  /** Where that sentence starts on the edited timeline, in seconds. */
  start: number;
}

export type DraftLine =
  | ({ name: string; fit: true; shows: string } & DraftMoment)
  | { name: string; fit: false; missing: string; nearest?: DraftMoment };

export interface DraftReply {
  lines: DraftLine[];
}

const SHOWS_CHARS = 160;
const MISSING_CHARS = 120;

/** One line of plain text with no dashes a reader would see as em dashes and
 * no quote marks that would close the creator's quote early. */
export function plainPhrase(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value
    .replace(/\s*[\u2014\u2013]\s*/g, ", ")
    .replace(/["\u201C\u201D]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[,;:.\s]+/, "")
    .replace(/[.;:,\s]+$/, "");
  if (!cleaned) return undefined;
  if (cleaned.length <= max) return cleaned;
  const cut = cleaned.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (space > max / 2 ? cut.slice(0, space) : cut).replace(/[,;:\s]+$/, "");
}

function moment(input: DraftInput, value: unknown): DraftMoment | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as Record<string, unknown>;
  if (typeof raw.quote !== "string") return undefined;
  const claimed = typeof raw.sentence === "number" ? raw.sentence : -1;
  const index = locateQuote(input.sentences, claimed, raw.quote);
  if (index === null) return undefined;
  return {
    sentence: index,
    quote: raw.quote.trim(),
    start: input.sentences[index].start,
  };
}

function line(input: DraftInput, value: unknown): DraftLine | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const name = typeof raw.name === "string" ? raw.name.replace(/^\//, "") : "";
  if (!input.looks.some((look) => look.name === name)) return null;
  if (raw.fit === true) {
    const found = moment(input, raw);
    const shows = plainPhrase(raw.shows, SHOWS_CHARS);
    return found && shows ? { name, fit: true, shows, ...found } : null;
  }
  if (raw.fit === false) {
    const missing = plainPhrase(raw.missing, MISSING_CHARS);
    if (!missing) return null;
    const nearest = moment(input, raw.nearest);
    return nearest
      ? { name, fit: false, missing, nearest }
      : { name, fit: false, missing };
  }
  return null;
}

/** The lines worth showing, one per look at most, in the order picked. */
export function parseDraftReply(
  input: DraftInput,
  raw: Record<string, unknown> | null,
): DraftReply {
  const list = Array.isArray(raw?.looks) ? raw.looks : [];
  const byName = new Map<string, DraftLine>();
  for (const item of list) {
    const parsed = line(input, item);
    if (parsed && !byName.has(parsed.name)) byName.set(parsed.name, parsed);
  }
  return {
    lines: input.looks
      .map((look) => byName.get(look.name))
      .filter((item): item is DraftLine => !!item),
  };
}
