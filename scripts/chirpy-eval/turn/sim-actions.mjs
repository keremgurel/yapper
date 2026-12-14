import { blockSpec, shortID } from "../looks.mjs";
import { uuidFrom } from "./sim-project.mjs";

/**
 * Runs one act call against a SimProject the way AppActionRegistry
 * executeBatch does at the edges that matter for scoring: one atomic edit
 * (any refusal rolls the whole call back and is reported on its step), a
 * stale revision refused, block text past maxLength refused with the Mac's
 * own words, and receipts that say what changed. Overlays, frames, masks,
 * deletes and trims change the snapshot as they would on the Mac, so a read or a look after the
 * edit sees it; actions the simulator does not model are reported as applied
 * and listed in appliedElsewhere.
 */
export function runAct(project, call, executionSeed) {
  if (call.revision !== project.context.revision)
    return refuseAll(
      call,
      "The project changed while I was planning. Ask again using its current state.",
    );
  if (
    call.actions.length === 1 &&
    call.actions[0].action === "editor.history.restore"
  ) {
    const direction = call.actions[0].arguments.direction;
    const ok = project.restore(direction);
    return receipts(call, ok ? "applied" : "rejected", [
      ok
        ? `${direction === "undo" ? "Undid" : "Redid"} the last edit.`
        : "There is nothing to undo.",
    ]);
  }
  const before = project.snapshot();
  const beforeWords = structuredClone(project.words);
  project.checkpoint();
  const messages = [];
  const created = [];
  for (const [index, action] of call.actions.entries()) {
    try {
      const done = execute(
        project,
        action,
        `${executionSeed}:${call.id}:${index}`,
      );
      if (typeof done === "string") messages.push(done);
      else {
        messages.push(done.message);
        created.push({ index, overlayID: done.overlayID });
      }
    } catch (error) {
      project.context = before;
      project.words = beforeWords;
      project.history.pop();
      return refuseAll(call, error.message, index);
    }
  }
  project.bump();
  return { ...receipts(call, "applied", messages), created };
}

function execute(project, { action, arguments: args }, seed) {
  switch (action) {
    case "editor.styles.placeBlock":
      return placeBlock(project, args, seed);
    case "editor.styles.composeBlock":
      return composeBlock(project, args, seed);
    case "editor.styles.setBlock":
      return setBlock(project, args);
    case "editor.transcript.setWordRangesKept": {
      let changed = 0;
      for (const range of args.ranges)
        changed += project.setKept(range.first, range.last, args.kept);
      return changed
        ? `${args.kept ? "Restored" : "Cut"} ${changed} words.`
        : "Those words were already that way.";
    }
    case "editor.captions.setVisible":
      project.context.captionsVisible = args.visible;
      return args.visible ? "Captions on." : "Captions off.";
    case "editor.captions.setStyle":
      project.context.captionStyle = {
        ...project.context.captionStyle,
        ...args.style,
      };
      return "Caption style saved.";
    case "editor.overlays.add":
      return addOverlay(project, args, seed);
    case "editor.overlays.setFrame":
      return setFrame(project, args);
    case "editor.masks.setRegion":
      return setMask(project, args, seed);
    case "editor.timeline.delete":
      return deleteItems(project, args.itemIDs);
    case "editor.timeline.trim":
      return trimItems(project, args);
    default:
      project.context.appliedElsewhere = [
        ...(project.context.appliedElsewhere ?? []),
        action,
      ];
      return `${action} applied.`;
  }
}

function addOverlay(project, args, seed) {
  const media = (project.context.media ?? []).find(
    (m) => m.id === args.mediaID,
  );
  if (!media) throw new Error("That file is not in this project.");
  const start = project.resolve(args.at);
  if (start == null)
    throw new Error("I could not find that moment in the speech.");
  const overlay = {
    id: uuidFrom(seed),
    mediaID: args.mediaID,
    timelineStart: round3(start),
    duration: args.duration ?? 3,
    x: 0,
    y: 0,
    width: 1,
    height: 1,
    track: 0,
  };
  project.context.overlays = [...(project.context.overlays ?? []), overlay];
  media.usedAsOverlay = true;
  return {
    message: `Placed ${media.name ?? "the file"} at ${overlay.timelineStart} s.`,
    overlayID: overlay.id,
  };
}

function setFrame(project, args) {
  const overlays = project.context.overlays ?? [];
  const targets = args.all
    ? overlays
    : overlays.filter((o) => args.overlayIDs.includes(o.id));
  if (!targets.length) throw new Error("No overlay matches those IDs.");
  for (const overlay of targets) {
    if (args.fit === "full")
      Object.assign(overlay, { x: 0, y: 0, width: 1, height: 1 });
    for (const key of ["x", "y", "width", "height", "rotation"])
      if (args[key] != null) overlay[key] = args[key];
  }
  return `Changed the frame of ${targets.length} overlay${targets.length === 1 ? "" : "s"}.`;
}

function setMask(project, args, seed) {
  if (!(project.context.overlays ?? []).some((o) => o.id === args.overlayID))
    throw new Error("No overlay matches that ID.");
  const masks = project.context.masks ?? [];
  const regionID = args.regionID ?? uuidFrom(seed);
  const mask = { ...args, regionID };
  const index = masks.findIndex((m) => m.regionID === regionID);
  project.context.masks =
    index < 0 ? [...masks, mask] : masks.with(index, mask);
  return `${index < 0 ? "Added" : "Updated"} the mask "${args.label}".`;
}

function deleteItems(project, itemIDs) {
  const ids = new Set(itemIDs.map((id) => id.toUpperCase()));
  const has = (id) => ids.has(String(id).toUpperCase());
  const ctx = project.context;
  const before = (ctx.timelineItems ?? []).length + (ctx.overlays ?? []).length;
  ctx.timelineItems = (ctx.timelineItems ?? []).filter((i) => !has(i.id));
  ctx.overlays = ctx.overlays && ctx.overlays.filter((o) => !has(o.id));
  ctx.hostedBlocks =
    ctx.hostedBlocks && ctx.hostedBlocks.filter((b) => !has(b.overlayID));
  const removed =
    before - ctx.timelineItems.length - (ctx.overlays ?? []).length;
  if (!removed) throw new Error("No timeline item matches those IDs.");
  return `Deleted ${removed} item${removed === 1 ? "" : "s"}.`;
}

function trimItems(project, { itemIDs, edge, to }) {
  const at = project.resolve(to, edge === "end" ? "end" : "start");
  if (at == null) throw new Error("I could not find that moment.");
  const ids = new Set(itemIDs.map((id) => id.toUpperCase()));
  const key = edge === "end" ? "end" : "start";
  let trimmed = 0;
  for (const item of project.context.timelineItems ?? [])
    if (ids.has(String(item.id).toUpperCase())) {
      item[key] = round3(at);
      trimmed++;
    }
  for (const block of project.context.hostedBlocks ?? [])
    if (ids.has(String(block.overlayID).toUpperCase())) block[key] = round3(at);
  if (!trimmed) throw new Error("No timeline item matches those IDs.");
  return `Moved the ${key} of ${trimmed} item${trimmed === 1 ? "" : "s"} to ${round3(at)} s.`;
}

const round3 = (value) => Math.round(value * 1000) / 1000;

function placeBlock(project, args, seed) {
  const block = blockSpec(args.styleID);
  if (!block) throw new Error(`There is no block called ${args.styleID}.`);
  const start = project.resolve(args.at, "start");
  if (start == null)
    throw new Error(
      `I couldn't find “${args.at?.phrase ?? args.at?.kind}” in the kept speech.`,
    );
  let end = args.until
    ? project.resolve(args.until, "end")
    : project.sentenceEnd(start);
  if (end == null)
    throw new Error(
      `I couldn't find “${args.until?.phrase}” in the kept speech.`,
    );
  if (end <= start + 0.2)
    end = Math.min(project.context.duration, start + block.durationS);
  const content = fields(block.content, args.content, "field");
  const options = fields(block.options, args.options, "setting");
  const overlayID = uuidFrom(`block:${seed}`);
  const placed = {
    overlayID,
    styleID: block.id,
    name: block.name,
    start: round(start),
    end: round(end),
    content,
    options,
    settings: [],
  };
  project.context.hostedBlocks = [
    ...(project.context.hostedBlocks ?? []),
    placed,
  ];
  project.context.timelineItems = [
    ...(project.context.timelineItems ?? []),
    {
      id: overlayID,
      kind: "overlay",
      start: placed.start,
      end: placed.end,
      media: block.name,
    },
  ].sort((a, b) => a.start - b.start);
  return {
    message: `Placed ${block.name} from ${placed.start.toFixed(1)} s to ${placed.end.toFixed(1)} s.`,
    overlayID,
  };
}

/** A composed block is a new recipe, so its fields are whatever the brief
 * asked for: it is placed like its base, keeping the brief and the content
 * as sent. */
function composeBlock(project, args, seed) {
  const placed = placeBlock(
    project,
    { ...args, styleID: args.baseStyleID, content: [], options: [] },
    seed,
  );
  const block = project.context.hostedBlocks.find(
    (b) => b.overlayID === placed.overlayID,
  );
  block.composedFrom = block.styleID;
  block.brief = args.brief;
  block.content = Object.fromEntries(
    (args.content ?? []).map((pair) => [pair.field, pair.value]),
  );
  return { ...placed, message: `Composed ${placed.message.slice(7)}` };
}

function setBlock(project, args) {
  const placed = (project.context.hostedBlocks ?? []).find(
    (b) => b.overlayID === args.overlayID,
  );
  if (!placed) throw new Error("That block is not on the timeline.");
  const block = blockSpec(placed.styleID);
  Object.assign(
    placed.content,
    fields(block?.content ?? [], args.content, "field"),
  );
  Object.assign(
    placed.options,
    fields(block?.options ?? [], args.options, "setting"),
  );
  return `Updated ${placed.name}.`;
}

/** HostedBlockFieldValue.coerce for the parts scoring sees. */
function fields(specs, pairs = [], what) {
  const out = {};
  for (const { field, value } of pairs ?? []) {
    const spec = specs.find((s) => s.id === field);
    if (!spec)
      throw new Error(
        `There is no ${what} called ${field}. It has: ${specs.map((s) => s.id).join(", ") || "none"}.`,
      );
    const text = String(value).trim();
    const limit = spec.maxLength ?? 400;
    if ((spec.kind ?? "text") === "text" && [...text].length > limit)
      throw new Error(
        `${spec.label} fits ${limit} characters; that was ${[...text].length}.`,
      );
    out[field] = String(value);
  }
  return out;
}

function receipts(call, status, messages) {
  return {
    id: call.id,
    ok: status === "applied",
    receipts: call.actions.map((action, index) => ({
      invocationID: call.invocationIDs[index],
      action: action.action,
      status,
      message: messages[index] ?? messages.at(-1) ?? "",
      changes:
        status === "applied"
          ? [{ property: "project", after: messages[index] ?? "" }]
          : [],
      skippedIDs: [],
      persisted: status === "applied",
    })),
  };
}

function refuseAll(call, message, failedAt) {
  return {
    id: call.id,
    ok: false,
    error: message,
    receipts: call.actions.map((action, index) => ({
      invocationID: call.invocationIDs[index],
      action: action.action,
      status: "rejected",
      message:
        failedAt === undefined || failedAt === index
          ? message
          : "Rolled back with the step that failed.",
      changes: [],
      skippedIDs: [],
      persisted: false,
    })),
  };
}

const round = (value) => Math.round(value * 1000) / 1000;
export { shortID };
