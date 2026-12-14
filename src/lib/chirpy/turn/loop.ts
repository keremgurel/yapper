import { createHash } from "node:crypto";
import { namesBlock, touchesBlock } from "./block-turn";
import { openingContext, overlayImage } from "./context-view";
import { dispatch } from "./dispatch";
import { TURN_LIMITS } from "./limits";
import { estimatedTokens, forgetImages, type ChatMessage } from "./messages";
import {
  retryableModelFailure,
  type CallModel,
  type ModelReply,
} from "./model";
import { listUsd } from "./prices";
import { openingMessage, systemPrompt } from "./prompt";
import { applyClientResults } from "./results";
import { newState, type LoopState } from "./state";
import { actionIndex } from "./tools/catalog";
import { TOOL_DEFINITIONS } from "./tools/definitions";
import { readTranscript } from "./tools/transcript";
import type { ClientCall, TurnRequest, TurnResponse } from "./wire";

/**
 * One HTTP step of a Chirpy turn. Given the saved loop state (none on step
 * 0) and what the Mac sent, it runs model calls, answering reads here, until
 * the model needs the Mac (act, look) or answers. Pure apart from `deps`, so
 * the route, the unit tests and the eval drive the same code.
 */
export interface TurnDeps {
  callModel: CallModel;
  now: () => number;
  models: { primary: string; escalate?: string };
  brandKit?: () => Promise<unknown>;
  signal?: AbortSignal;
}

export class TurnStepError extends Error {}

/** Time a model call needs to be worth starting in this step. */
const MIN_CALL_MS = 10_000;

export async function runTurnStep(
  previous: LoopState | null,
  request: TurnRequest,
  deps: TurnDeps,
): Promise<{ state: LoopState; response: TurnResponse }> {
  const stepStarted = deps.now();
  let state: LoopState;
  if (!previous) {
    if (request.step !== 0) throw new TurnStepError("unknown_turn");
    state = openTurn(request, deps);
  } else {
    if (previous.lastResponse && request.step === previous.step - 1)
      return { state: previous, response: previous.lastResponse };
    if (previous.done) throw new TurnStepError("turn_finished");
    if (request.step !== previous.step)
      throw new TurnStepError("step_out_of_order");
    if (request.projectID !== previous.projectID)
      throw new TurnStepError("project_changed");
    state = structuredClone(previous);
    state.messages.push(
      ...applyClientResults(state, request.results, request.context),
    );
    state.pending = [];
  }
  const response = request.cancel
    ? finish(state, closingWithoutModel(state, "Stopped."), "done")
    : await drive(state, request, deps, stepStarted);
  state.step += 1;
  state.lastResponse = response;
  state.done = response.status === "done";
  return { state, response };
}

function openTurn(request: TurnRequest, deps: TurnDeps): LoopState {
  const context = request.context;
  const sentences = readTranscript(context, {}, TURN_LIMITS.readChars);
  const numbered = readTranscript(
    context,
    { firstWord: 0 },
    TURN_LIMITS.readChars,
  );
  const text = openingMessage(
    request.messages ?? [],
    openingContext(context),
    `Sentences with timeline times:\n${sentences}\n\nNumbered words:\n${numbered}`,
  );
  const image = overlayImage(context);
  const user: ChatMessage = image
    ? {
        role: "user",
        content: [
          { type: "text", text },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${image}`,
              detail: "high",
            },
          },
        ],
      }
    : { role: "user", content: text };
  const state = newState({
    executionID: request.executionID,
    projectID: request.projectID,
    model: deps.models.primary,
    now: deps.now(),
    messages: [
      { role: "system", content: systemPrompt(actionIndex(request.catalog)) },
      user,
    ],
  });
  state.request =
    (request.messages ?? []).findLast((m) => m.role === "user")?.content ?? "";
  state.blockTurn = namesBlock(state.request);
  return state;
}

async function drive(
  state: LoopState,
  request: TurnRequest,
  deps: TurnDeps,
  stepStarted: number,
): Promise<TurnResponse> {
  for (;;) {
    const stepLeft = stepStarted + TURN_LIMITS.stepMs - deps.now();
    if (stepLeft < MIN_CALL_MS)
      return {
        status: "client",
        step: state.step + 1,
        calls: [],
        progress: "Still working…",
      };
    const closing = turnSpent(state, deps.now());
    if (
      (closing && state.counts.modelCalls >= TURN_LIMITS.modelCalls) ||
      wouldBreakBudget(state)
    )
      return finish(state, closingWithoutModel(state), "done");
    maybeEscalate(state, deps);
    let reply: ModelReply;
    try {
      reply = await callModel(
        state,
        deps,
        closing,
        Math.min(stepLeft - 2_000, 45_000),
      );
    } catch (error) {
      // A first call that fails fails step 0, so the turn is not charged.
      // Anywhere else the step saves the state with the failure counted
      // (rolling it back would let a retried step spend without limit) and
      // the client posts again, until a third failure ends the turn.
      if (
        state.step === 0 &&
        state.counts.modelCalls === state.counts.failedCalls
      )
        throw error;
      if (state.counts.appliedActs || state.counts.failedCalls >= 3)
        return finish(
          state,
          closingWithoutModel(
            state,
            "I lost the connection before I could finish.",
          ),
          "trouble",
        );
      return {
        status: "client",
        step: state.step + 1,
        calls: [],
        progress: "Still working…",
      };
    }
    state.messages.push({
      role: "assistant",
      content: reply.content || null,
      ...(reply.toolCalls.length && !closing
        ? { tool_calls: reply.toolCalls }
        : {}),
    });
    state.messages = keepOpeningPicture(state.messages);
    if (closing || !reply.toolCalls.length)
      return finish(
        state,
        reply.content.trim() || closingWithoutModel(state),
        toneOf(state, reply.content),
      );
    const calls: ClientCall[] = [];
    for (const toolCall of reply.toolCalls) {
      const block = touchesBlock(toolCall);
      if (block.reads || block.writes) state.blockTurn = true;
      if (block.writes && canEscalate(state, deps)) {
        state.messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: BLOCK_HANDOFF,
        });
        continue;
      }
      const result = await dispatch(toolCall, {
        state,
        context: request.context,
        catalog: request.catalog,
        brandKit: deps.brandKit,
      });
      if (result.kind === "answer")
        state.messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: result.content,
        });
      else {
        calls.push(result.call);
        state.pending.push(result.pending);
      }
    }
    if (calls.length)
      return {
        status: "client",
        step: state.step + 1,
        calls,
        progress: progressFor(calls),
      };
  }
}

async function callModel(
  state: LoopState,
  deps: TurnDeps,
  closing: boolean,
  timeoutMs: number,
) {
  const system =
    state.messages[0]?.role === "system" ? state.messages[0].content : "";
  const request = {
    model: state.model,
    messages: closing
      ? [
          ...state.messages,
          {
            role: "user" as const,
            content:
              "This turn is out of steps. Reply now in plain text with what actually changed (from the receipts) and anything left undone.",
          },
        ]
      : state.messages,
    tools: TOOL_DEFINITIONS,
    toolChoice: closing ? ("none" as const) : ("auto" as const),
    maxCompletionTokens: TURN_LIMITS.completionTokens,
    timeoutMs,
    signal: deps.signal,
    promptCacheKey: `chirpy-turn-${createHash("sha256").update(system).digest("hex").slice(0, 16)}`,
  };
  const started = deps.now();
  for (let attempt = 0; ; attempt++) {
    try {
      const reply = await deps.callModel({
        ...request,
        timeoutMs: timeoutMs - (deps.now() - started),
      });
      state.counts.modelCalls += 1;
      state.listUsd += listUsd(state.model, reply.usage);
      state.settledMicro += reply.usage.settledMicro ?? 0;
      if (!state.models.includes(state.model)) state.models.push(state.model);
      return reply;
    } catch (error) {
      state.counts.modelCalls += 1;
      state.counts.failedCalls += 1;
      if (
        attempt > 0 ||
        !retryableModelFailure(error) ||
        timeoutMs - (deps.now() - started) < MIN_CALL_MS
      )
        throw error;
    }
  }
}

/** A call whose uncached price alone would take the turn past twice its
 * budget is not made, however large the context or results grew. */
function wouldBreakBudget(state: LoopState): boolean {
  const estimate = listUsd(state.model, {
    promptTokens: estimatedTokens(state.messages),
    cachedTokens: 0,
    completionTokens: TURN_LIMITS.completionTokens,
  });
  return state.listUsd + estimate > TURN_LIMITS.listUsd * 2;
}

function turnSpent(state: LoopState, now: number): boolean {
  return (
    state.counts.modelCalls >= TURN_LIMITS.modelCalls - 1 ||
    now - state.startedAt > TURN_LIMITS.elapsedMs ||
    state.listUsd >= TURN_LIMITS.listUsd
  );
}

const BLOCK_HANDOFF =
  "Not run, nothing changed: drawn blocks are written by the editor model, which takes over this turn now. Send the act again, with every field checked against the transcript.";

const canEscalate = (state: LoopState, deps: TurnDeps) =>
  !state.escalated &&
  !!deps.models.escalate &&
  deps.models.escalate !== state.model;

/** Hard turns go to the stronger model: repeated refusals mean the cheap
 * one is not getting the arguments right, and a turn that writes a drawn
 * block needs the creator's exact words and numbers (block-turn.ts). */
function maybeEscalate(state: LoopState, deps: TurnDeps) {
  const escalate = deps.models.escalate;
  if (!escalate || !canEscalate(state, deps)) return;
  if (state.counts.refusals >= 2 || state.blockTurn) {
    state.model = escalate;
    state.escalated = true;
  }
}

/** Keep the picture in the opening message (the selected overlay's source);
 * stills from look calls are seen once. */
function keepOpeningPicture(messages: ChatMessage[]): ChatMessage[] {
  const [system, opening, ...rest] = messages;
  return [system, opening, ...forgetImages(rest)];
}

function finish(
  state: LoopState,
  message: string,
  tone: "done" | "trouble" | "question",
): TurnResponse {
  return {
    status: "done",
    step: state.step + 1,
    message,
    tone,
    usage: {
      modelCalls: state.counts.modelCalls,
      actCalls: state.counts.actCalls,
      lookCalls: state.counts.lookCalls,
      listUsd: Math.round(state.listUsd * 1e6) / 1e6,
      models: state.models,
    },
  };
}

function toneOf(
  state: LoopState,
  message: string,
): "done" | "trouble" | "question" {
  if (state.counts.actCalls && !state.counts.appliedActs) return "trouble";
  if (!state.counts.appliedActs && message.trim().endsWith("?"))
    return "question";
  return "done";
}

/** An answer from the receipts alone, when no model call is left for one. */
function closingWithoutModel(state: LoopState, lead = ""): string {
  const applied = state.applied.filter(Boolean);
  const body = applied.length
    ? `Done: ${applied.slice(-4).join(" ")}`
    : "Nothing was changed.";
  return [lead, body].filter(Boolean).join(" ");
}

function progressFor(calls: ClientCall[]): string {
  const act = calls.find((call) => call.tool === "act");
  if (!act) return "Checking how it looks…";
  const ids = act.tool === "act" ? act.actions.map((a) => a.action) : [];
  if (ids.some((id) => id.startsWith("editor.styles")))
    return "Placing the look…";
  if (
    ids.some(
      (id) =>
        id.startsWith("editor.transcript") || id.startsWith("editor.timeline"),
    )
  )
    return "Cutting…";
  if (ids.some((id) => id.startsWith("editor.captions")))
    return "Updating captions…";
  return "Making the edit…";
}
