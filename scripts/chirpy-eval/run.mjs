import fs from "node:fs/promises";
import path from "node:path";
import { runAttempt } from "./attempt.mjs";
import { runTurnAttempt } from "./turn/attempt.mjs";
import { installFetchCapture } from "./capture.mjs";
import { loadCases } from "./cases.mjs";
import { loadEvalEnv, ROOT } from "./env.mjs";
import { loadPlanner } from "./load-planner.mjs";
import { RunBudget } from "./budget.mjs";
import { markdownReport } from "./report.mjs";
import { catalog } from "./surplus.mjs";
import { list, parseArgs, stamp } from "./cli.mjs";
import { pickVariants } from "./variants.mjs";

/**
 * Chirpy planner evaluation against the production planner in src/.
 *
 *   node scripts/chirpy-eval/run.mjs --models gpt-5.4,gpt-5.4-mini --runs 3 \
 *     [--variants baseline,effort-low] [--cases id,id] [--tags safety] \
 *     [--payload captured.json,...] [--concurrency 4] [--out results.jsonl] \
 *     [--report report.md] [--dry]
 *     [--planner turn] [--escalate claude-opus-5.5] [--resume] \
 *     [--max-usd 5] [--min-lb 0.9]
 *
 * `--planner turn` runs the v2 turn loop (src/lib/chirpy/turn/) with a
 * simulated Mac (turn/attempt.mjs) instead of the v1 planner; `--escalate`
 * names the model hard turns move to.
 *
 * Models run one after another because the planners read the model from the
 * environment (AI_CHIRPY_MODEL, and AI_CHIRPY_STUDIO_MODEL for Studio cases);
 * attempts inside a model run concurrently, run-major, so repeats of a case
 * are spread out. Every attempt is appended to the JSONL as it finishes, so
 * a killed run keeps what it measured; report.mjs re-renders any JSONL.
 *
 * --max-usd (default 5) is a hard cap on what this run spends: a turn starts
 * only if it fits under the cap at the dearest price seen so far. --min-lb
 * drops a model once its Wilson lower bound cannot reach that bar. The run
 * stops on the first 402 and prints spend per model at the end.
 */
const args = parseArgs();

loadEvalEnv();
const models = list(args.models ?? "gpt-5.4");
const variants = pickVariants(list(args.variants ?? "baseline"));
const runs = Number(args.runs ?? 1);
const concurrency = Number(args.concurrency ?? 4);
const maxUsd = Number(args["max-usd"] ?? 5);
const minLowerBound = Number(args["min-lb"] ?? 0);
const out =
  args.out ?? path.join(ROOT, `scripts/chirpy-eval/results/${stamp()}.jsonl`);
const { cases, skipped } = await loadCases({
  only: list(args.cases),
  tags: list(args.tags),
  payloads: list(args.payload),
});
if (!cases.length) throw new Error("no cases selected");

console.error(
  `${cases.length} cases (${cases.filter((c) => c.safety).length} safety) × ${models.length} models × ${variants.length} variants × ${runs} runs = ${cases.length * models.length * variants.length * runs} turns` +
    (skipped.length ? `\nskipped: ${skipped.join("; ")}` : ""),
);

if (args.dry === "true") {
  for (const testCase of cases) {
    const input = testCase.build();
    console.log(
      `${testCase.id.padEnd(30)} ${testCase.tags.join(",").padEnd(28)} ${input.studio ? "studio" : `${input.catalog.length} actions`}, context ${JSON.stringify(input.context).length} chars, ${input.messages.length} messages`,
    );
  }
  process.exit(0);
}

const planner = await loadPlanner();
for (const testCase of cases.filter((c) => c.tags.includes("captured")))
  if (!planner.parsePlanInput(testCase.build()))
    throw new Error(
      `${testCase.id}: captured payload is not a valid plan request`,
    );
installFetchCapture();
const prices = await catalog();
for (const model of models)
  if (!prices.has(model))
    console.error(
      `warning: ${model} is not in the Surplus catalog; list cost will be blank`,
    );

await fs.mkdir(path.dirname(path.resolve(out)), { recursive: true });
// --resume keeps the rows already in --out and reruns only the jobs that are
// missing or died on a provider error (payment, rate limit, outage), so a run
// cut short by an empty balance does not pay twice for what finished.
const attempts = args.resume === "true" ? await finishedAttempts(out) : [];
if (args.resume === "true")
  await fs.writeFile(
    out,
    attempts.map((attempt) => JSON.stringify(attempt) + "\n").join(""),
  );
const finished = new Set(attempts.map(jobKey));
const selected = new Set(cases.map((testCase) => testCase.id));
// A first turn before any has finished is priced as an uncached opening
// (about 45k prompt and 3k output tokens), times four calls for the loop.
const budget = new RunBudget({
  maxUsd,
  minLowerBound,
  guessUsd: (model) => {
    const price = prices.get(model);
    if (!price) return 0.25;
    const opening = 45_000 * price.prompt + 3_000 * price.completion;
    return args.planner === "turn" ? opening * 4 : opening;
  },
});
console.error(
  `spend cap $${maxUsd}` +
    (minLowerBound
      ? `, dropping models below lower bound ${minLowerBound}`
      : ""),
);
for (const model of models) {
  if (budget.stopped) break;
  process.env.AI_CHIRPY_MODEL = model;
  process.env.AI_CHIRPY_STUDIO_MODEL = model;
  const jobs = [];
  for (let run = 1; run <= runs; run++)
    for (const variant of variants)
      for (const testCase of cases)
        if (
          !finished.has(
            jobKey({ model, variant: variant.name, run, case: testCase.id }),
          )
        )
          jobs.push({ testCase, variant, run });
  budget.plan(model, {
    prior: attempts.filter(
      (attempt) => attempt.model === model && selected.has(attempt.case),
    ),
    jobs: jobs.length,
  });
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, jobs.length) }, async () => {
      while (next < jobs.length) {
        const reservation = await budget.acquire(model);
        if (reservation == null) break;
        const job = jobs[next++];
        const attempt =
          args.planner === "turn" && !job.testCase.tags.includes("studio")
            ? await runTurnAttempt({
                turn: planner.turn,
                model,
                escalate: args.escalate,
                prices,
                ...job,
              })
            : await runAttempt({ planner, model, prices, ...job });
        budget.settle(model, attempt, reservation);
        attempts.push(attempt);
        await fs.appendFile(out, JSON.stringify(attempt) + "\n");
        console.error(
          `${model} ${job.variant.name} #${job.run} ${job.testCase.id}: ${attempt.pass ? "pass" : "FAIL"}` +
            ` ${(attempt.elapsedMs / 1000).toFixed(1)}s ${attempt.callCount} call(s)` +
            (attempt.listUsd != null
              ? ` list $${attempt.listUsd.toFixed(4)}`
              : "") +
            (attempt.pass ? "" : ` (${attempt.failures[0]})`),
        );
      }
    }),
  );
}

const report = markdownReport(attempts);
console.log(report);
console.error(budget.summary());
console.error(`results: ${path.relative(process.cwd(), path.resolve(out))}`);
if (args.report) await fs.writeFile(args.report, report);

function jobKey(attempt) {
  return [attempt.model, attempt.variant, attempt.run, attempt.case].join("|");
}

async function finishedAttempts(file) {
  const text = await fs.readFile(file, "utf8").catch(() => "");
  return text
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .filter(
      (attempt) =>
        !/ai_(402|429|5\d\d)|fetch failed/.test(
          JSON.stringify(attempt.error ?? ""),
        ),
    );
}
