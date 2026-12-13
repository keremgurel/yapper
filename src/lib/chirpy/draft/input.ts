/**
 * What the Mac sends when overlays are picked for Chirpy: each picked look as
 * the library describes it, and the kept transcript as sentences with the
 * second each starts on the edited timeline.
 */

export interface DraftField {
  id: string;
  label: string;
  help?: string;
  choices?: string[];
}

export interface DraftLook {
  /** What follows `/` in Chirpy, like "versus". */
  name: string;
  title: string;
  summary: string;
  /** The kind of moment it belongs on (`style-cue.ts`), when it has one. */
  moment?: string;
  /** Finishes "Use it when I ...". */
  when?: string;
  listen?: string[];
  fields: DraftField[];
}

export interface DraftSentence {
  start: number;
  text: string;
}

export interface DraftInput {
  looks: DraftLook[];
  sentences: DraftSentence[];
  /** Sentences other suggestions in the message already quote. */
  taken: number[];
}

export const DRAFT_LIMITS = {
  looks: 8,
  sentences: 400,
  sentenceChars: 400,
  fields: 12,
  text: 600,
} as const;

const NAME = /^[a-z0-9][a-z0-9-]{0,63}$/;

function text(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

function strings(value: unknown, max: number): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const list = value
    .map((item) => text(item, 60))
    .filter((item): item is string => !!item)
    .slice(0, max);
  return list.length ? list : undefined;
}

function field(value: unknown): DraftField | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const id = text(raw.id, 64);
  const label = text(raw.label, 80);
  if (!id || !label) return null;
  return {
    id,
    label,
    help: text(raw.help, DRAFT_LIMITS.text),
    choices: strings(raw.choices, 12),
  };
}

function look(value: unknown): DraftLook | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const title = text(raw.title, 80);
  const summary = text(raw.summary, DRAFT_LIMITS.text);
  if (!NAME.test(name) || !title || !summary) return null;
  const fields = Array.isArray(raw.fields)
    ? raw.fields
        .map(field)
        .filter((item): item is DraftField => !!item)
        .slice(0, DRAFT_LIMITS.fields)
    : [];
  return {
    name,
    title,
    summary,
    moment: text(raw.moment, 32),
    when: text(raw.when, 160),
    listen: strings(raw.listen, 16),
    fields,
  };
}

function sentence(value: unknown): DraftSentence | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const words = text(raw.text, DRAFT_LIMITS.sentenceChars);
  const start = raw.start;
  if (!words || typeof start !== "number" || !Number.isFinite(start))
    return null;
  if (start < 0) return null;
  return { start, text: words };
}

/** The request, or null when it is not one the route can answer. */
export function parseDraftInput(value: unknown): DraftInput | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  if (!Array.isArray(raw.looks) || !Array.isArray(raw.sentences)) return null;
  if (raw.looks.length === 0 || raw.looks.length > DRAFT_LIMITS.looks)
    return null;
  if (
    raw.sentences.length === 0 ||
    raw.sentences.length > DRAFT_LIMITS.sentences
  )
    return null;
  const looks = raw.looks.map(look);
  const sentences = raw.sentences.map(sentence);
  if (looks.some((item) => !item) || sentences.some((item) => !item))
    return null;
  const names = new Set(looks.map((item) => item!.name));
  if (names.size !== looks.length) return null;
  const taken = Array.isArray(raw.taken)
    ? [...new Set(raw.taken)].filter(
        (index): index is number =>
          Number.isInteger(index) &&
          (index as number) >= 0 &&
          (index as number) < sentences.length,
      )
    : [];
  return {
    looks: looks as DraftLook[],
    sentences: sentences as DraftSentence[],
    taken,
  };
}
