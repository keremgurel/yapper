import { record } from "../protocol";
import { stateAfterAct, withoutJpeg } from "./context-view";
import type { ChatMessage, ContentPart } from "./messages";
import type { LoopState, PendingCall } from "./state";
import type { ClientResult } from "./wire";

/**
 * Turns what the Mac reports for each pending call into messages for the
 * model: receipts and the updated project for an act, stills for a look.
 * A call the Mac did not answer is reported as not run, never as done.
 */
export function applyClientResults(
  state: LoopState,
  results: ClientResult[] = [],
  context: Record<string, unknown>,
): ChatMessage[] {
  const out: ChatMessage[] = [];
  const pictures: ContentPart[] = [];
  for (const call of state.pending) {
    const result = results.find((item) => item.id === call.id);
    if (!result) {
      out.push(
        tool(
          call.id,
          `Not run: the app did not report a result for this ${call.tool}.`,
        ),
      );
      continue;
    }
    if (call.tool === "act")
      out.push(tool(call.id, actResult(state, call, result, context)));
    else {
      const { text, parts } = lookResult(result);
      out.push(tool(call.id, text));
      pictures.push(...parts);
    }
  }
  if (pictures.length) out.push({ role: "user", content: pictures });
  return out;
}

function tool(id: string, content: string): ChatMessage {
  return { role: "tool", tool_call_id: id, content };
}

function actResult(
  state: LoopState,
  call: PendingCall,
  result: ClientResult,
  context: Record<string, unknown>,
): string {
  const receipts = (result.receipts ?? []).filter(record).map((receipt) => ({
    action: receipt.action,
    status: receipt.status,
    message: receipt.message,
    changes: Array.isArray(receipt.changes)
      ? receipt.changes.slice(0, 8)
      : undefined,
    skippedIDs:
      Array.isArray(receipt.skippedIDs) && receipt.skippedIDs.length
        ? receipt.skippedIDs
        : undefined,
  }));
  const applied = receipts.some((r) => r.status === "applied");
  if (applied) {
    state.counts.appliedActs += 1;
    rememberEdit(state, call);
    for (const r of receipts)
      if (typeof r.message === "string") state.applied.push(r.message);
  } else state.counts.refusals += 1;
  const parts = [
    result.ok || applied
      ? "The app ran the edit."
      : `The app refused the edit${result.error ? `: ${result.error}` : "."}`,
    `Receipts: ${JSON.stringify(receipts)}`,
  ];
  if (call.notes?.length) parts.push(`Notes: ${call.notes.join(" ")}`);
  parts.push(`Project now: ${JSON.stringify(stateAfterAct(context))}`);
  return parts.join("\n");
}

function lookResult(result: ClientResult): {
  text: string;
  parts: ContentPart[];
} {
  if (!result.ok || !result.frames?.length)
    return {
      text: `No stills: ${result.error ?? "the app could not draw them."}`,
      parts: [],
    };
  const described = result.frames.map((frame) => withoutJpeg({ ...frame }));
  return {
    text: `Stills drawn, shown in the next message in this order: ${JSON.stringify(described)}. faces are fractions of the frame from the top left; freeY are heights (in the block's 1080-wide design frame) that nothing covers.`,
    parts: result.frames.flatMap((frame): ContentPart[] => [
      { type: "text", text: `Still at ${frame.at.toFixed(2)} s:` },
      {
        type: "image_url",
        image_url: {
          url: `data:image/jpeg;base64,${frame.jpeg}`,
          detail: "high",
        },
      },
    ]),
  };
}

/** Keeps what an applied act did, so a later act cannot repeat it. An undo
 * takes back the act before it. */
function rememberEdit(state: LoopState, call: PendingCall) {
  const actions = call.actions ?? [];
  const edits = (state.appliedEdits ??= []);
  const [only] = actions;
  if (
    actions.length === 1 &&
    only.action === "editor.history.restore" &&
    only.arguments.direction === "undo"
  )
    edits.pop();
  else edits.push(actions);
}
