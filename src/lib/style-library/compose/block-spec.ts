/**
 * The fields of a block Chirpy wrote, in the shape the Mac's
 * `HostedBlockSpec` reads from `blocks.json`, so a written block places,
 * changes with `setBlock` and is reviewed like a library one.
 */

export interface ComposedField {
  id: string;
  label: string;
  help: string;
  kind: "number" | "enum" | "color" | "boolean" | "text";
  default: string | number | boolean;
  min?: number;
  max?: number;
  maxLength?: number;
  choices?: { value: string; label: string }[];
}

export interface ComposedSpec {
  name: string;
  summary: string;
  durationS: number;
  options: ComposedField[];
  content: ComposedField[];
  sampleContent: Record<string, string>;
}

const KINDS = new Set(["number", "enum", "color", "boolean", "text"]);
const ID = /^[a-z][a-zA-Z0-9]{0,31}$/;
const HEX = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/;
const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

function field(raw: unknown, problems: string[]): ComposedField | null {
  if (!raw || typeof raw !== "object") return null;
  const f = raw as Record<string, unknown>;
  const id = typeof f.id === "string" ? f.id : "";
  if (!ID.test(id)) {
    problems.push(`A field id "${id}" is not camelCase.`);
    return null;
  }
  if (typeof f.kind !== "string" || !KINDS.has(f.kind)) {
    problems.push(`Field ${id} has no kind it can take.`);
    return null;
  }
  const kind = f.kind as ComposedField["kind"];
  const out: ComposedField = {
    id,
    label: text(f.label, 40) || id,
    help: text(f.help, 240),
    kind,
    default: "",
  };
  if (kind === "number") {
    const min = Number(f.min),
      max = Number(f.max),
      value = Number(f.default);
    if (![min, max, value].every(Number.isFinite) || min > max) {
      problems.push(
        `Number field ${id} needs a default between a min and a max.`,
      );
      return null;
    }
    Object.assign(out, {
      min,
      max,
      default: Math.min(max, Math.max(min, value)),
    });
  } else if (kind === "enum") {
    const choices = Array.isArray(f.choices)
      ? f.choices
          .map((c) =>
            c && typeof c === "object" ? (c as Record<string, unknown>) : {},
          )
          .map((c) => ({
            value: text(c.value, 40),
            label: text(c.label, 40) || text(c.value, 40),
          }))
          .filter((c) => c.value)
          .slice(0, 12)
      : [];
    if (!choices.length) {
      problems.push(`Enum field ${id} has no choices.`);
      return null;
    }
    const value = text(f.default, 40);
    Object.assign(out, {
      choices,
      default: choices.some((c) => c.value === value)
        ? value
        : choices[0].value,
    });
  } else if (kind === "color") {
    const value = text(f.default, 9);
    out.default = HEX.test(value) ? value : "#FFFFFF";
  } else if (kind === "boolean") {
    out.default = f.default === true || f.default === "true";
  } else {
    out.default = text(f.default, 400);
    out.maxLength = Math.min(400, Math.max(1, Number(f.maxLength) || 120));
  }
  return out;
}

function fields(
  raw: unknown,
  problems: string[],
  what: string,
): ComposedField[] {
  if (!Array.isArray(raw)) {
    problems.push(`${what} is not a list.`);
    return [];
  }
  if (raw.length > 8) problems.push(`${what} has more than 8 fields.`);
  return raw.slice(0, 8).flatMap((f) => field(f, problems) ?? []);
}

export function checkBlockSpec(
  raw: unknown,
): { ok: true; spec: ComposedSpec } | { ok: false; problems: string[] } {
  if (!raw || typeof raw !== "object")
    return { ok: false, problems: ["The reply is not a JSON object."] };
  const r = raw as Record<string, unknown>;
  const problems: string[] = [];
  const options = fields(r.options, problems, "options");
  const content = fields(r.content, problems, "content");
  const ids = [...options, ...content].map((f) => f.id);
  if (new Set(ids).size !== ids.length)
    problems.push("Two fields share an id.");
  const centerY = options.find((f) => f.id === "centerY");
  if (centerY?.kind !== "number")
    problems.push('There is no number option "centerY".');
  if (!content.length) problems.push("It has no content fields.");
  const name = text(r.name, 40);
  if (!name) problems.push("It has no name.");
  const durationS = Number(r.durationS);
  const samples =
    r.sampleContent && typeof r.sampleContent === "object"
      ? (r.sampleContent as Record<string, unknown>)
      : {};
  const sampleContent = Object.fromEntries(
    content.map((f) => [f.id, text(samples[f.id], 400) || String(f.default)]),
  );
  if (problems.length) return { ok: false, problems };
  return {
    ok: true,
    spec: {
      name,
      summary: text(r.summary, 400),
      durationS: Number.isFinite(durationS)
        ? Math.min(30, Math.max(1, durationS))
        : 4,
      options,
      content,
      sampleContent,
    },
  };
}
