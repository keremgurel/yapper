import { createHash } from "node:crypto";
import type { ChatMessage } from "./messages";
import type { TurnResponse } from "./wire";

/**
 * Everything the loop carries between HTTP steps. It lives on the server
 * (the turn's ledger row), never on the client, so budgets cannot be reset
 * by replaying an old step.
 */
export interface PendingCall {
  id: string;
  tool: "act" | "look";
  /** Notes from the server's check, sent back with the receipts. */
  notes?: string[];
  actionCount?: number;
  /** The actions an act sent, kept once the app applies them. */
  actions?: Array<{ action: string; arguments: Record<string, unknown> }>;
}

export interface TurnCounts {
  modelCalls: number;
  actCalls: number;
  lookCalls: number;
  actions: number;
  /** act calls the server or the Mac refused. */
  refusals: number;
  /** act calls with at least one applied receipt. */
  appliedActs: number;
  /** Model calls that failed. They count against modelCalls too. */
  failedCalls: number;
}

export interface LoopState {
  version: 1;
  executionID: string;
  projectID: string;
  startedAt: number;
  /** The step number the client must send next. */
  step: number;
  model: string;
  escalated: boolean;
  /** The creator's latest message, for the act checks. */
  request?: string;
  /** Actions of each act the app applied this turn, oldest first; an undo
   * takes the last one off. For the repeat check across acts. */
  appliedEdits?: Array<
    Array<{ action: string; arguments: Record<string, unknown> }>
  >;
  messages: ChatMessage[];
  pending: PendingCall[];
  counts: TurnCounts;
  listUsd: number;
  settledMicro: number;
  /** Receipt messages of applied edits, for an answer the loop writes itself. */
  applied: string[];
  models: string[];
  /** The answer to the last step, returned again if that step is retried. */
  lastResponse?: TurnResponse;
  done: boolean;
}

export function newState(input: {
  executionID: string;
  projectID: string;
  model: string;
  messages: ChatMessage[];
  now: number;
}): LoopState {
  return {
    version: 1,
    executionID: input.executionID,
    projectID: input.projectID,
    startedAt: input.now,
    step: 0,
    model: input.model,
    escalated: false,
    messages: input.messages,
    pending: [],
    counts: {
      modelCalls: 0,
      actCalls: 0,
      lookCalls: 0,
      actions: 0,
      refusals: 0,
      appliedActs: 0,
      failedCalls: 0,
    },
    listUsd: 0,
    settledMicro: 0,
    applied: [],
    models: [],
    done: false,
  };
}

/**
 * Invocation IDs for one act call, derived from the execution ID and the
 * call's place in the turn. The same step retried gets the same IDs, so the
 * Mac finds the receipts it already recorded instead of editing again.
 */
export function invocationIDs(
  executionID: string,
  actIndex: number,
  count: number,
): string[] {
  return Array.from({ length: count }, (_, index) => {
    const hex = createHash("sha256")
      .update(`${executionID}:act:${actIndex}:${index}`)
      .digest("hex");
    return [
      hex.slice(0, 8),
      hex.slice(8, 12),
      `4${hex.slice(13, 16)}`,
      `${((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16)}${hex.slice(17, 20)}`,
      hex.slice(20, 32),
    ].join("-");
  });
}
