import { record } from "../protocol";
import type { ToolCall } from "./messages";
import { blockSpec } from "./tools/recipe-catalog";

/**
 * Whether a turn writes a drawn block. Those turns go to the escalation
 * model: the eval showed the primary placing the right look with the wrong
 * words or numbers, and the stronger model fixing almost all of them.
 */

/** The creator's message names a drawn block with /, like /flyline. */
export function namesBlock(request: string): boolean {
  return [...request.matchAll(/(?:^|\s)\/([a-z][a-z0-9.-]*[a-z0-9])/gi)].some(
    ([, id]) => blockSpec(id) !== undefined,
  );
}

/** A tool call that places or rewrites a block, or reads a block's fields
 * to write one. */
export function touchesBlock(call: ToolCall): {
  writes: boolean;
  reads: boolean;
} {
  let args: unknown;
  try {
    args = JSON.parse(call.function.arguments || "{}");
  } catch {
    return { writes: false, reads: false };
  }
  if (!record(args)) return { writes: false, reads: false };
  if (call.function.name === "act") {
    const actions = Array.isArray(args.actions) ? args.actions : [];
    return {
      writes: actions.some(
        (a) =>
          record(a) &&
          (a.action === "editor.styles.placeBlock" ||
            a.action === "editor.styles.setBlock"),
      ),
      reads: false,
    };
  }
  if (call.function.name === "describe_recipes") {
    const ids = Array.isArray(args.ids) ? args.ids : [];
    return {
      writes: false,
      reads: ids.some((id) => typeof id === "string" && !!blockSpec(id)),
    };
  }
  return { writes: false, reads: false };
}
