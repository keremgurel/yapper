import { blockSpec, shortID } from "../looks.mjs";
import { uuidFrom } from "./sim-project.mjs";

/**
 * Runs one act call against a SimProject the way AppActionRegistry
 * executeBatch does at the edges that matter for scoring: one atomic edit
 * (any refusal rolls the whole call back and is reported on its step), a
 * stale revision refused, block text past maxLength refused with the Mac's
 * own words, and receipts that say what changed. Actions the simulator does
 * not model are reported as applied without changing the snapshot.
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
    default:
      project.context.appliedElsewhere = [
        ...(project.context.appliedElsewhere ?? []),
        action,
      ];
      return `${action} applied.`;
  }
}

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
