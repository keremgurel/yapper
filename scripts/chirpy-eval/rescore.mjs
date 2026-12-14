import fs from "node:fs/promises";
import { loadCases } from "./cases.mjs";
import { markdownReport } from "./report.mjs";
import { scorePlan } from "./score.mjs";

/**
 * Score stored plans again with today's checks, without calling a model:
 * after a check is fixed, the plans a run already paid for are re-judged.
 *
 *   node scripts/chirpy-eval/rescore.mjs results.jsonl [--out rescored.jsonl]
 *
 * Cases are rebuilt from cases/, so a case whose checks changed is scored
 * by the new ones. Attempts whose case no longer exists are kept as they were.
 */
const [file, flag, outArg] = process.argv.slice(2);
if (!file) throw new Error("usage: rescore.mjs results.jsonl [--out file]");
const out =
  flag === "--out" ? outArg : file.replace(/\.jsonl$/, ".rescored.jsonl");
const attempts = (await fs.readFile(file, "utf8"))
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));
const { cases } = await loadCases({
  only: [...new Set(attempts.map((a) => a.case))],
});
const byID = new Map(cases.map((c) => [c.id, c]));
let changed = 0;
const rescored = attempts.map((attempt) => {
  const testCase = byID.get(attempt.case);
  if (!testCase || attempt.error) return attempt;
  // A v2 turn's checks on the project it left behind ([final]) need the
  // simulated project, which is not saved; keep them as they were.
  const failures = [
    ...scorePlan(testCase, attempt.plan, testCase.build()),
    ...attempt.failures.filter((failure) => failure.startsWith("[final]")),
  ];
  const pass = failures.length === 0;
  if (pass !== attempt.pass) changed++;
  return { ...attempt, pass, failures };
});
await fs.writeFile(
  out,
  rescored.map((a) => JSON.stringify(a)).join("\n") + "\n",
);
console.error(
  `${changed} of ${attempts.length} verdicts changed; wrote ${out}`,
);
console.log(markdownReport(rescored));
