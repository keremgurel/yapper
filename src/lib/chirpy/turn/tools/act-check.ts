import { record, validate, type PlanInput } from "../../protocol";
import { checkRepeats } from "./act-repeats";
import { checkBlockContent, type BlockContentEnv } from "./block-content";
import { availableActions } from "./catalog";
import { blockSpec } from "./recipe-catalog";

/**
 * Checks an act call on the server before it goes to the Mac, so a call the
 * Mac would refuse costs one model call to fix instead of a round trip:
 * every action advertised by this build, arguments matching its schema,
 * workflows and app.* actions alone, no id that is not in the project, and
 * block text that fits each field (the Mac refuses longer text, and the
 * block never lands). With the creator's request and spoken numbers it also
 * refuses block text that says the wrong thing and acts that repeat
 * themselves (block-content.ts, act-repeats.ts). The Mac still validates
 * everything itself.
 */
export interface ActCheck {
  ok: boolean;
  /** Why the call was refused, written for the model to fix it. */
  problems: string[];
  /** Things that will happen but may not be wanted, sent with the result. */
  notes: string[];
}

type Call = { action: string; arguments: Record<string, unknown> };

export function checkAct(
  calls: unknown,
  catalog: PlanInput["catalog"],
  context: Record<string, unknown>,
  env?: BlockContentEnv,
): ActCheck {
  const problems: string[] = [];
  const notes: string[] = [];
  if (!Array.isArray(calls) || !calls.length || calls.length > 8)
    return {
      ok: false,
      problems: ["actions must list 1 to 8 actions."],
      notes,
    };
  const available = availableActions(catalog);
  const known = JSON.stringify(context).toLowerCase();
  calls.forEach((raw, index) => {
    const where = `actions[${index}]`;
    if (
      !record(raw) ||
      typeof raw.action !== "string" ||
      !record(raw.arguments)
    ) {
      problems.push(`${where} needs action (string) and arguments (object).`);
      return;
    }
    const call = raw as Call;
    const action = available.find((item) => item.id === call.action);
    if (!action) {
      problems.push(
        `${where}: ${call.action} is not an action this Mac can run. Use find_actions.`,
      );
      return;
    }
    if (
      (action.effect === "workflow" || action.id.startsWith("app.")) &&
      calls.length !== 1
    )
      problems.push(
        `${where}: ${action.id} must run alone in its own act call.`,
      );
    if (
      !validate(
        call.arguments,
        action.parameters as Parameters<typeof validate>[1],
      )
    )
      problems.push(
        `${where}: arguments for ${action.id} do not match its schema (required fields, enum values, UUIDs, ranges, extra fields). Call describe_actions for it.`,
      );
    for (const id of referencedIDs(call.arguments))
      if (!known.includes(id.toLowerCase()))
        problems.push(
          `${where}: ${id} is not an id in the project. Read the project for the right id.`,
        );
    const block = blockFor(call, context);
    if (block) checkBlockText(call, block, where, problems, notes);
    if (block && env)
      problems.push(...checkBlockContent(call, block, env, where));
  });
  if (env && !problems.length)
    problems.push(
      ...checkRepeats(calls as Call[], context, env.request, env.earlier),
    );
  return { ok: problems.length === 0, problems, notes };
}

/** Values of every argument whose key ends in ID or IDs. */
function referencedIDs(value: unknown, key = ""): string[] {
  if (Array.isArray(value))
    return value.flatMap((item) => referencedIDs(item, key));
  if (record(value))
    return Object.entries(value).flatMap(([k, v]) => referencedIDs(v, k));
  return typeof value === "string" &&
    /IDs?$/.test(key) &&
    key !== "styleID" &&
    key !== "templateID"
    ? [value]
    : [];
}

function blockFor(call: Call, context: Record<string, unknown>) {
  if (
    call.action === "editor.styles.placeBlock" &&
    typeof call.arguments.styleID === "string"
  )
    return blockSpec(call.arguments.styleID);
  if (call.action === "editor.styles.setBlock") {
    const placed = (
      Array.isArray(context.hostedBlocks) ? context.hostedBlocks : []
    ).find(
      (item) => record(item) && item.overlayID === call.arguments.overlayID,
    );
    return record(placed) && typeof placed.styleID === "string"
      ? blockSpec(placed.styleID)
      : undefined;
  }
  return undefined;
}

function checkBlockText(
  call: Call,
  block: NonNullable<ReturnType<typeof blockSpec>>,
  where: string,
  problems: string[],
  notes: string[],
) {
  const content = Array.isArray(call.arguments.content)
    ? call.arguments.content
    : [];
  for (const pair of content) {
    if (
      !record(pair) ||
      typeof pair.field !== "string" ||
      typeof pair.value !== "string"
    )
      continue;
    const field = block.content.find((f) => f.id === pair.field);
    if (!field) {
      problems.push(
        `${where}: ${block.name} has no field ${pair.field}. It has: ${block.content.map((f) => f.id).join(", ")}.`,
      );
      continue;
    }
    const limit = field.maxLength ?? 400;
    const length = [...pair.value.trim()].length;
    if (length > limit)
      problems.push(
        `${where}: ${field.label} (${field.id}) fits ${limit} characters; that was ${length}. Keep the punchy part of what they said, move the rest to another field or leave it out.`,
      );
  }
  if (call.action === "editor.styles.placeBlock") {
    const filled = new Set(
      content
        .filter(
          (p) => record(p) && typeof p.value === "string" && p.value.trim(),
        )
        .map((p) => (p as { field: string }).field),
    );
    const empty = block.content
      .filter((f) => !filled.has(f.id))
      .map((f) => f.id);
    if (empty.length === block.content.length && block.content.length)
      notes.push(
        `${block.name} was placed with no content, so it draws the preview's sample words. That is right only if the creator asked for it exactly as shown.`,
      );
    else if (empty.length)
      notes.push(
        `${block.name} fields left empty: ${empty.join(", ")}. An empty list field can draw nothing at all.`,
      );
  }
}
