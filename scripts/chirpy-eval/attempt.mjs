import { withTurn } from "./capture.mjs";
import { scorePlan } from "./score.mjs";
import { listCostUsd, usageSummary } from "./surplus.mjs";
import { runAct } from "./turn/sim-actions.mjs";
import { SimProject } from "./turn/sim-project.mjs";
import { finalStateFailures } from "./turn/state-checks.mjs";

/**
 * One case, one model, one variant, one run: call the production planner
 * exactly as the route does, record every provider call it made, and score
 * the plan it returned. The caller sets AI_CHIRPY_MODEL (and the Studio
 * planner's AI_CHIRPY_STUDIO_MODEL) for the model group.
 */
export async function runAttempt({
  planner,
  testCase,
  model,
  variant,
  run,
  prices,
}) {
  const input = testCase.build();
  const started = performance.now();
  const turn = await withTurn({ variant }, () =>
    input.studio
      ? planner.planStudio(input.input, input.overview)
      : planner.planChirpy(input),
  );
  const elapsedMs = Math.round(performance.now() - started);
  const plan = turn.value ?? null;
  const failures = turn.error
    ? [`planner threw ${turn.error.message}`]
    : [
        ...scorePlan(testCase, plan, input),
        ...v1FinalState(testCase, plan, input),
      ];

  const price = prices.get(model);
  const calls = turn.calls.map((call) => ({
    status: call.status ?? null,
    model: call.request?.model ?? null,
    elapsedMs: call.elapsedMs ?? null,
    finishReason: call.finishReason ?? null,
    providerError: call.providerError ?? call.networkError ?? null,
    requestBytes: call.requestBytes ?? null,
    request: call.request ?? null,
    rewritten: call.rewritten ?? [],
    headers: call.headers ?? {},
    usage: usageSummary(call.usage),
    listUsd: listCostUsd(call.usage, price),
  }));
  const sum = (pick) =>
    calls.reduce((total, call) => total + (pick(call) ?? 0), 0);
  return {
    case: testCase.id,
    tags: testCase.tags,
    safety: testCase.safety,
    model,
    variant: variant.name,
    run,
    pass: failures.length === 0,
    failures,
    error: turn.error?.message ?? null,
    blockedEgress: turn.blocked,
    modelMismatch: calls.some((call) => call.model && call.model !== model),
    elapsedMs,
    calls,
    callCount: calls.length,
    promptTokens: sum((c) => c.usage.prompt),
    cachedTokens: sum((c) => c.usage.cached),
    outputTokens: sum((c) => c.usage.output),
    reasoningTokens: sum((c) => c.usage.reasoning),
    listUsd: price ? sum((c) => c.listUsd) : null,
    settledUsd: calls.every((c) => c.usage.settledMicro != null)
      ? sum((c) => c.usage.settledMicro) / 1e6
      : null,
    plan,
  };
}

/**
 * Multi-step cases judge the project a turn leaves behind (`expect.final`).
 * v1's one plan runs as one batch on the same simulated project v2 edits,
 * so both are held to the same result.
 */
function v1FinalState(testCase, plan, input) {
  if (!testCase.expect?.final || !plan || input.studio) return [];
  const project = new SimProject(input.context, testCase.take);
  if (plan.actions.length)
    runAct(
      project,
      {
        id: "v1",
        actions: plan.actions,
        invocationIDs: plan.actions.map((_, index) => `v1-${index}`),
        revision: project.context.revision,
      },
      input.executionID,
    );
  return finalStateFailures(testCase, project, plan, []);
}
