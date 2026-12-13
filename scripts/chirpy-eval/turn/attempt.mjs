import { randomUUID } from "node:crypto";
import { withTurn } from "../capture.mjs";
import { scorePlan } from "../score.mjs";
import { listCostUsd, usageSummary } from "../surplus.mjs";
import { netPlan } from "./net-plan.mjs";
import { runAct } from "./sim-actions.mjs";
import { runLook } from "./sim-look.mjs";
import { SimProject } from "./sim-project.mjs";
import { finalStateFailures } from "./state-checks.mjs";

/**
 * One case through the v2 turn loop with a simulated Mac: the same cases,
 * checks and cost accounting as the v1 attempt. The loop's act and look
 * calls run against a SimProject; the edits that landed are folded into one
 * v1-shaped plan for the v1 checks, and `expect.final` checks the project
 * the turn left behind (multi-step cases).
 */
export async function runTurnAttempt({
  turn,
  testCase,
  model,
  escalate,
  prices,
  run,
  variant,
}) {
  const input = testCase.build();
  const project = new SimProject(input.context, testCase.take);
  const log = [];
  const looks = [];
  const started = performance.now();
  const outcome = await withTurn({ variant }, async () => {
    let state = null;
    let step = 0;
    let results;
    const sessionID = input.sessionID;
    for (let guard = 0; guard < 40; guard++) {
      const request = {
        protocolVersion: 2,
        executionID: input.executionID,
        projectID: input.projectID,
        sessionID,
        revision: project.context.revision,
        step,
        context: project.snapshot(),
        catalog: input.catalog,
        ...(step === 0 ? { messages: input.messages } : {}),
        ...(results ? { results } : {}),
      };
      const out = await turn.runTurnStep(state, request, {
        callModel: turn.callTurnModel,
        now: Date.now,
        models: { primary: model, escalate },
      });
      state = out.state;
      if (out.response.status === "done")
        return { response: out.response, state };
      results = [];
      for (const call of out.response.calls) {
        if (call.tool === "act") {
          const { created = [], ...result } = runAct(
            project,
            call,
            input.executionID,
          );
          log.push({ call, result, created });
          results.push(result);
        } else {
          const result = await runLook(project, call);
          looks.push({ at: call.at, ok: result.ok, error: result.error });
          results.push(result);
        }
      }
      step = out.response.step;
    }
    throw new Error("turn did not finish in 40 steps");
  });
  const elapsedMs = Math.round(performance.now() - started);
  const response = outcome.value?.response;
  const plan = response ? netPlan(response.message, log) : null;
  const failures = outcome.error
    ? [`turn threw ${outcome.error.message}`]
    : [
        ...scorePlan(testCase, plan, input),
        ...finalStateFailures(testCase, project, response, looks),
      ];
  const price = (name) => prices.get(name);
  const calls = outcome.calls.map((call) => ({
    status: call.status ?? null,
    model: call.request?.model ?? null,
    elapsedMs: call.elapsedMs ?? null,
    finishReason: call.finishReason ?? null,
    providerError: call.providerError ?? call.networkError ?? null,
    requestBytes: call.requestBytes ?? null,
    request: call.request ?? null,
    headers: call.headers ?? {},
    usage: usageSummary(call.usage),
    listUsd: listCostUsd(call.usage, price(call.request?.model)),
  }));
  const sum = (pick) =>
    calls.reduce((total, call) => total + (pick(call) ?? 0), 0);
  return {
    case: testCase.id,
    tags: testCase.tags,
    safety: testCase.safety,
    planner: "turn",
    model,
    escalate: escalate ?? null,
    variant: variant.name,
    run,
    pass: failures.length === 0,
    failures,
    error: outcome.error?.message ?? null,
    blockedEgress: outcome.blocked,
    elapsedMs,
    calls,
    callCount: calls.length,
    promptTokens: sum((c) => c.usage.prompt),
    cachedTokens: sum((c) => c.usage.cached),
    outputTokens: sum((c) => c.usage.output),
    reasoningTokens: sum((c) => c.usage.reasoning),
    listUsd: sum((c) => c.listUsd),
    settledUsd: calls.every((c) => c.usage.settledMicro != null)
      ? sum((c) => c.usage.settledMicro) / 1e6
      : null,
    turn: response?.usage ?? null,
    acts: log.map((entry) => ({
      actions: entry.call.actions,
      ok: entry.result.ok,
      error: entry.result.error ?? null,
    })),
    looks,
    toolTrace: (outcome.value?.state?.messages ?? [])
      .filter((m) => m.role === "assistant")
      .flatMap((m) => (m.tool_calls ?? []).map((t) => t.function.name)),
    plan,
    randomID: randomUUID(),
  };
}
