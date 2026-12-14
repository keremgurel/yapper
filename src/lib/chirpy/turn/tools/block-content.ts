import { record } from "../../protocol";
import type { HostedBlock } from "./recipe-catalog";
import { numbersIn } from "./spoken-numbers";

/**
 * Checks what a drawn block will say against what the creator asked and
 * said, so a block that would land with the wrong words is refused with the
 * reason instead: content sent when they asked for the preview exactly as
 * shown, a block left empty when they did not, the list or number a look is
 * built around left empty, and a number they never say.
 */
export interface BlockContentEnv {
  /** The creator's latest message. */
  request: string;
  /** Every number the speech or the request says, from spokenNumbers. */
  spoken: Set<string>;
  /** Actions the app already applied this turn, for the repeat check. */
  earlier?: Array<{ action: string; arguments: Record<string, unknown> }>;
}

type Call = { action: string; arguments: Record<string, unknown> };

const EXACTLY_AS_SHOWN =
  /exactly (?:as|like) (?:shown|it is|it looks|the preview|in the preview)|sample words and all|(?:don'?t|do not) change the (?:words|text)|as[- ]is\b/i;

const OPTIONAL =
  /leave it empty|optional|empty for (?:none|a bare|plain)|empty to hide|no \w+ leaves|for none|empty means|can be (?:left )?empty/i;

/** Fields whose numbers are positions, shapes or scales, not things said. */
const NOT_SAID =
  /counting from 1|percent across|separated by commas|only the shape|empty means/i;

/** The fields a look is built around: its list and its numbers. Other
 * fields can stay empty when the take has no words for them. */
const isCore = (field: { id: string; help?: string }) =>
  /one per line/i.test(field.help ?? "") ||
  /^(?:number|value|from|to)$|Value$/.test(field.id);

export function asksExactlyAsShown(request: string): boolean {
  return EXACTLY_AS_SHOWN.test(request);
}

export function checkBlockContent(
  call: Call,
  block: HostedBlock,
  env: BlockContentEnv,
  where: string,
): string[] {
  const values = new Map<string, string>();
  for (const pair of Array.isArray(call.arguments.content)
    ? call.arguments.content
    : [])
    if (
      record(pair) &&
      typeof pair.field === "string" &&
      typeof pair.value === "string"
    )
      values.set(pair.field, pair.value.trim());
  const filled = [...values.values()].filter(Boolean).length;
  const exact = asksExactlyAsShown(env.request);
  const placing = call.action === "editor.styles.placeBlock";
  if (exact)
    return placing && filled
      ? [
          `${where}: the creator asked for ${block.name} exactly as shown, so send content: [] and let it draw the preview's own words.`,
        ]
      : [];
  if (placing && !filled)
    return [
      `${where}: ${block.name} with no content draws the preview's sample words. Fill its fields from what the creator says from the anchor on (read_transcript); only a request for it exactly as shown leaves them empty.`,
    ];
  const problems: string[] = [];
  for (const field of block.content) {
    const value = values.get(field.id);
    const help = field.help ?? "";
    const needed =
      isCore(field) &&
      !OPTIONAL.test(help) &&
      !NOT_SAID.test(help) &&
      !field.choices;
    const missing = placing ? !value : value === "";
    if (needed && missing)
      problems.push(
        `${where}: ${field.label} (${field.id}) is empty and ${block.name} needs it (${field.help ?? field.label}). Fill it with the creator's words for it; if the take has none, pick another look or tell the creator.`,
      );
    if (!value || NOT_SAID.test(help)) continue;
    const unsaid = numbersIn(value).filter((n) => !env.spoken.has(n));
    if (unsaid.length)
      problems.push(
        `${where}: ${field.label} (${field.id}) has ${unsaid.join(", ")}, which the creator never says. Use the numbers they say at that point, written as the field shows them.`,
      );
  }
  return problems;
}
