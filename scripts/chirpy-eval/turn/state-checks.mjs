import { check } from "../predicates.mjs";

/**
 * `expect.final`: checks on the project a v2 turn leaves behind, for the
 * multi-step cases where the order of edits matters less than the result.
 *
 *   cut       [[first, last]] word numbers that must end up cut
 *   kept      [[first, last]] word numbers that must stay
 *   blocks    [{ style, words: [regex], minItems: { field, count },
 *               startsAfter, endsBefore, count }] placed blocks to find
 *   blockCount  exact number of placed blocks
 *   state     predicates (predicates.mjs) on the final context
 *   looked    true: the turn must have looked at its result
 */
export function finalStateFailures(testCase, project, response, looks = []) {
  const want = testCase.expect?.final;
  if (!want) return [];
  const failures = [];
  const word = (n) => project.words.find((w) => w.n === n);
  for (const [first, last] of want.cut ?? [])
    for (let n = first; n <= last; n++)
      if (word(n)?.kept !== false)
        failures.push(`[final] word ${n} should be cut`);
  for (const [first, last] of want.kept ?? [])
    for (let n = first; n <= last; n++)
      if (word(n) && !word(n).kept)
        failures.push(`[final] word ${n} should be kept`);
  const blocks = project.context.hostedBlocks ?? [];
  if (want.blockCount !== undefined && blocks.length !== want.blockCount)
    failures.push(`[final] ${blocks.length} blocks, want ${want.blockCount}`);
  for (const spec of want.blocks ?? []) {
    const found = blocks.filter(
      (b) => b.styleID === spec.style || b.styleID.endsWith(`.${spec.style}`),
    );
    if (!found.length) {
      failures.push(`[final] no ${spec.style} block`);
      continue;
    }
    const block = found.at(-1);
    const text = Object.values(block.content).join(" | ");
    for (const pattern of spec.words ?? [])
      if (!new RegExp(pattern, "i").test(text))
        failures.push(`[final] ${spec.style} lacks /${pattern}/ in "${text}"`);
    if (spec.minItems) {
      const lines = String(block.content[spec.minItems.field] ?? "")
        .split(/\n|\|/)
        .filter((l) => l.trim());
      if (lines.length < spec.minItems.count)
        failures.push(
          `[final] ${spec.style}.${spec.minItems.field} has ${lines.length} items, want ${spec.minItems.count}+`,
        );
    }
    if (spec.startsAfter !== undefined && block.start < spec.startsAfter)
      failures.push(
        `[final] ${spec.style} starts at ${block.start}, want after ${spec.startsAfter}`,
      );
    if (spec.endsBefore !== undefined && block.end > spec.endsBefore)
      failures.push(
        `[final] ${spec.style} ends at ${block.end}, want before ${spec.endsBefore}`,
      );
    if (spec.count !== undefined && found.length !== spec.count)
      failures.push(
        `[final] ${found.length} ${spec.style} blocks, want ${spec.count}`,
      );
  }
  for (const predicate of want.state ?? [])
    failures.push(...check(project.context, predicate, "[final] context"));
  if (want.looked && !looks.length)
    failures.push("[final] never looked at the result");
  if (want.messageMentions)
    for (const pattern of want.messageMentions)
      if (!new RegExp(pattern, "i").test(response?.message ?? ""))
        failures.push(`[final] message lacks /${pattern}/`);
  return failures;
}
