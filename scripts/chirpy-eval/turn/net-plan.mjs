/**
 * What a v2 turn did, as one v1-shaped plan, so the v1 checks score both
 * planners on the same terms. Only edits the app applied count. An undo
 * takes back the edit before it; a setBlock on a block placed earlier in
 * the same turn is folded into that placeBlock, because the creator ends up
 * with one block showing the final words. A delete or trim of a block placed
 * in the same turn is folded the same way: the delete takes the placement
 * out, and a trim only moves the block's own timing. Setting the same mask
 * region again replaces the earlier call: the creator sees one mask.
 *
 * log: [{ call: ActCall, result: ClientResult, created: [{ index, overlayID }] }]
 */
export function netPlan(message, log) {
  const kept = [];
  for (const entry of log) {
    if (!entry.result.ok) continue;
    const [first] = entry.call.actions;
    if (
      entry.call.actions.length === 1 &&
      first.action === "editor.history.restore"
    ) {
      if (first.arguments.direction === "undo") kept.pop();
      continue;
    }
    kept.push(entry);
  }
  const actions = [];
  const placedBy = new Map();
  for (const entry of kept)
    entry.call.actions.forEach((action, index) => {
      const copy = structuredClone(action);
      const folded =
        copy.action === "editor.styles.setBlock" &&
        placedBy.get(copy.arguments.overlayID);
      const ownIDs = (copy.arguments?.itemIDs ?? []).filter((id) =>
        placedBy.has(id),
      );
      if (
        (copy.action === "editor.timeline.delete" ||
          copy.action === "editor.timeline.trim") &&
        ownIDs.length
      ) {
        if (copy.action === "editor.timeline.delete")
          for (const id of ownIDs) {
            const at = actions.indexOf(placedBy.get(id));
            if (at >= 0) actions.splice(at, 1);
            placedBy.delete(id);
          }
        const rest = copy.arguments.itemIDs.filter(
          (id) => !ownIDs.includes(id),
        );
        if (!rest.length) return;
        copy.arguments.itemIDs = rest;
      }
      if (folded) {
        merge(folded.arguments, "content", copy.arguments.content);
        merge(folded.arguments, "options", copy.arguments.options);
        return;
      }
      if (copy.action === "editor.masks.setRegion" && copy.arguments.regionID) {
        const earlier = actions.findIndex(
          (a) =>
            a.action === "editor.masks.setRegion" &&
            a.arguments.overlayID === copy.arguments.overlayID &&
            a.arguments.regionID === copy.arguments.regionID,
        );
        if (earlier >= 0) actions.splice(earlier, 1);
      }
      actions.push(copy);
      const created = entry.created.find((c) => c.index === index);
      if (created) placedBy.set(created.overlayID, copy);
    });
  return { message, actions };
}

function merge(target, key, pairs = []) {
  if (!pairs?.length) return;
  const list = (target[key] ??= []);
  for (const pair of pairs) {
    const at = list.findIndex((p) => p.field === pair.field);
    if (at >= 0) list[at] = pair;
    else list.push(pair);
  }
}
