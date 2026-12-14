import assert from "node:assert/strict";
import { test } from "node:test";
import { RunBudget } from "./budget.mjs";

// node --test scripts/chirpy-eval/budget.test.mjs

const turn = (pass, settledUsd, extra = {}) => ({
  pass,
  settledUsd,
  listUsd: settledUsd * 2,
  calls: [{ status: 200 }],
  ...extra,
});

test("waits beside turns in flight, then decides on real cost", async () => {
  const budget = new RunBudget({ maxUsd: 1, guessUsd: () => 0.3 });
  budget.plan("m", { jobs: 10 });
  const a = budget.take("m");
  const b = budget.take("m");
  const c = budget.take("m");
  assert.equal(budget.take("m"), "wait", "a fourth 0.30 turn waits");
  const fourth = budget.acquire("m");
  budget.settle("m", turn(true, 0.05), a);
  assert.equal(await fourth, 0.05, "priced at the dearest real turn");
  budget.settle("m", turn(true, 0.3), b);
  budget.settle("m", turn(true, 0.35), c);
  const fifth = budget.acquire("m");
  budget.settle("m", turn(true, 0.05), 0.05);
  assert.equal(await fifth, null, "0.75 spent + 0.35 next passes $1");
  assert.match(budget.stopped, /cap/);
});

test("stops when nothing is in flight and the next turn does not fit", () => {
  const budget = new RunBudget({ maxUsd: 0.2, guessUsd: () => 0.3 });
  budget.plan("m", { jobs: 10 });
  assert.equal(budget.take("m"), null);
  assert.match(budget.stopped, /cap/);
});

test("prices later turns at the dearest one seen", () => {
  const budget = new RunBudget({ maxUsd: 1, guessUsd: () => 0.01 });
  budget.plan("m", { jobs: 10 });
  budget.settle("m", turn(true, 0.6), budget.take("m"));
  assert.equal(budget.take("m"), null, "0.60 spent + 0.60 next > 1");
  assert.match(budget.stopped, /cap/);
});

test("stops a model whose lower bound cannot reach the bar", () => {
  const budget = new RunBudget({ minLowerBound: 0.9, guessUsd: () => 0 });
  budget.plan("weak", { jobs: 40 });
  budget.plan("strong", { jobs: 40 });
  for (let i = 0; i < 6; i++)
    budget.settle("weak", turn(false, 0), budget.take("weak"));
  assert.match(budget.modelStopped("weak"), /lower bound/);
  assert.equal(budget.take("weak"), null);
  budget.settle("strong", turn(true, 0), budget.take("strong"));
  assert.equal(budget.modelStopped("strong"), null);
  assert.equal(budget.stopped, null, "one weak model does not stop the run");
});

test("counts turns kept by --resume, but not provider errors", () => {
  const budget = new RunBudget({ minLowerBound: 0.9 });
  const prior = [
    ...Array.from({ length: 8 }, () => turn(false, 0)),
    ...Array.from({ length: 30 }, () => turn(false, 0, { error: "ai_402" })),
  ];
  budget.plan("m", { prior, jobs: 30 });
  assert.match(budget.modelStopped("m"), /8 failed/);
});

test("a 402 stops the whole run and is not a failure", () => {
  const budget = new RunBudget({ minLowerBound: 0.9 });
  budget.plan("m", { jobs: 100 });
  budget.settle(
    "m",
    turn(false, 0, { error: "ai_402", calls: [{ status: 402 }] }),
    budget.take("m"),
  );
  assert.match(budget.stopped, /402/);
  assert.equal(budget.modelStopped("m"), null);
});

test("drops the priced guess once a real turn has finished", () => {
  const budget = new RunBudget({ maxUsd: 1, guessUsd: () => 0.6 });
  budget.plan("m", { jobs: 10 });
  budget.settle("m", turn(true, 0.01), budget.take("m"));
  for (let i = 0; i < 5; i++) assert.notEqual(budget.take("m"), null);
});

test("stops instead of waiting forever when float residue is all that is reserved", async () => {
  const budget = new RunBudget({ maxUsd: 0.31, guessUsd: () => 0.1 });
  budget.plan("m", { jobs: 10 });
  const reservations = [budget.take("m"), budget.take("m"), budget.take("m")];
  // 0.1 + 0.1 + 0.1 - 0.1 - 0.1 - 0.1 leaves about 3e-17 in a float.
  for (const r of reservations) budget.settle("m", turn(true, 0.1), r);
  assert.equal(await budget.acquire("m"), null);
  assert.match(budget.stopped, /cap/);
});
