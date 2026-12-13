import { UUID, record } from "../protocol";

/**
 * The wire between the Mac and the turn loop (`POST /api/chirpy/turn`).
 *
 * The Mac opens a turn with step 0 (the conversation, a fresh project
 * snapshot and the actions its build can run). The server runs the model
 * until it needs the Mac: to run an edit (`act`) or to draw stills
 * (`look`). The Mac does that, then posts the next step with the results
 * and a fresh snapshot. The loop's own state stays on the server, keyed by
 * the turn's execution ID, so a step can be retried without running
 * anything twice and a client cannot reset the turn's budget.
 */
export interface TurnRequest {
  protocolVersion: 2;
  executionID: string;
  projectID: string;
  sessionID: string;
  revision: number;
  /** 0 opens the turn; each later step answers the previous step's calls. */
  step: number;
  context: Record<string, unknown>;
  catalog: Array<{ id: string; parameters?: unknown }>;
  /** The conversation, latest last. Required on step 0, ignored after. */
  messages?: Array<{ role: "user" | "assistant"; content: string }>;
  results?: ClientResult[];
  /** The creator stopped the turn: answer with what was done, call nothing. */
  cancel?: boolean;
}

export interface ActCall {
  id: string;
  tool: "act";
  actions: Array<{ action: string; arguments: Record<string, unknown> }>;
  /** One per action, derived from the execution ID, so a retried step can
   * find the receipts the Mac already recorded instead of editing again. */
  invocationIDs: string[];
  /** The project revision the model read; the Mac refuses a stale edit. */
  revision: number;
}

export interface LookCall {
  id: string;
  tool: "look";
  /** Timeline seconds to draw. */
  at: number[];
  /** Draw only this block over the take, to judge it alone. */
  overlayID?: string;
}

export type ClientCall = ActCall | LookCall;

export interface ClientFrame {
  at: number;
  jpeg: string;
  width?: number;
  height?: number;
  faces?: unknown;
  freeY?: unknown;
  layoutSpanID?: string;
  captionCenterY?: number;
}

export interface ClientResult {
  id: string;
  ok: boolean;
  /** AppActionResult receipts for an act. */
  receipts?: Array<Record<string, unknown>>;
  frames?: ClientFrame[];
  error?: string;
}

export type TurnResponse =
  | {
      status: "client";
      step: number;
      calls: ClientCall[];
      /** What the creator sees while the Mac works. */
      progress: string;
    }
  | {
      status: "done";
      step: number;
      message: string;
      tone: "done" | "trouble" | "question";
      usage: TurnUsage;
    };

export interface TurnUsage {
  modelCalls: number;
  actCalls: number;
  lookCalls: number;
  listUsd: number;
  models: string[];
}

const MAX_RESULTS = 8;
const MAX_FRAMES = 6;
const MAX_JPEG = 300_000;
/** The project snapshot, as v1's whole request. Only look stills may make a
 * step's body larger. */
const MAX_CONTEXT_CHARS = 512 * 1024;
const MAX_RECEIPTS_CHARS = 16 * 1024;
const MAX_ERROR_CHARS = 2_000;

/** Shape checks only; the loop checks results against its pending calls. */
export function parseTurnRequest(raw: unknown): TurnRequest | null {
  if (
    !record(raw) ||
    raw.protocolVersion !== 2 ||
    ![raw.executionID, raw.projectID, raw.sessionID].every(
      (id) => typeof id === "string" && UUID.test(id),
    ) ||
    !Number.isSafeInteger(raw.revision) ||
    (raw.revision as number) < 0 ||
    !Number.isSafeInteger(raw.step) ||
    (raw.step as number) < 0 ||
    (raw.step as number) > 64 ||
    !record(raw.context) ||
    JSON.stringify(raw.context).length > MAX_CONTEXT_CHARS
  )
    return null;
  if (
    !Array.isArray(raw.catalog) ||
    !raw.catalog.length ||
    raw.catalog.length > 160 ||
    !raw.catalog.every(
      (item) =>
        record(item) && typeof item.id === "string" && item.id.length <= 120,
    )
  )
    return null;
  if (raw.step === 0 && !validMessages(raw.messages)) return null;
  if (raw.results !== undefined && !validResults(raw.results)) return null;
  if (raw.cancel !== undefined && typeof raw.cancel !== "boolean") return null;
  return raw as unknown as TurnRequest;
}

function validMessages(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 20 &&
    value.every(
      (item) =>
        record(item) &&
        ["user", "assistant"].includes(item.role as string) &&
        typeof item.content === "string" &&
        item.content.length <= 6000,
    ) &&
    value.at(-1).role === "user"
  );
}

function validResults(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length <= MAX_RESULTS &&
    value.every(
      (item) =>
        record(item) &&
        typeof item.id === "string" &&
        typeof item.ok === "boolean" &&
        (item.receipts === undefined ||
          (Array.isArray(item.receipts) &&
            item.receipts.length <= 8 &&
            JSON.stringify(item.receipts).length <= MAX_RECEIPTS_CHARS)) &&
        (item.frames === undefined || validFrames(item.frames)) &&
        (item.error === undefined ||
          (typeof item.error === "string" &&
            item.error.length <= MAX_ERROR_CHARS)),
    )
  );
}

function validFrames(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length <= MAX_FRAMES &&
    value.every(
      (frame) =>
        record(frame) &&
        typeof frame.at === "number" &&
        typeof frame.jpeg === "string" &&
        frame.jpeg.length <= MAX_JPEG &&
        /^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(frame.jpeg),
    )
  );
}
