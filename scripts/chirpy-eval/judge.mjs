import fs from "node:fs/promises";
import path from "node:path";
import { loadCases } from "./cases.mjs";
import { list, parseArgs } from "./cli.mjs";
import { loadEvalEnv, ROOT } from "./env.mjs";
import { blockSpec } from "./looks.mjs";
import { renderPlaced } from "./render-block.mjs";
import { catalog, complete, listCostUsd } from "./surplus.mjs";

/**
 * Vision judge for picked looks. For every block a planner run placed, draw
 * it over the stand-in presenter (render-block.mjs) and ask a vision model
 * to score it against a short rubric. Deterministic checks say whether the
 * content is the creator's; this says whether it looks right on a face.
 *
 *   node scripts/chirpy-eval/judge.mjs results/takes-gpt-5.4.jsonl \
 *     [--runs 1] [--cases id,id] [--model gpt-5.4] [--concurrency 3] \
 *     [--out judged.jsonl] [--report judged.md]
 *
 * Each criterion is scored 0 (fails), 1 (so-so) or 2 (good). Renders are
 * kept next to the output so a score can be checked by eye. The judge's
 * cost per block is reported from the Surplus catalog list price.
 */
const RUBRIC = [
  [
    "words",
    "The words on the block are the creator's own, taken from what they said or typed, not generic filler or example text.",
  ],
  [
    "readable",
    "Every word can be read at phone size: no ellipsis cutting words off, no text too small or too long for its box.",
  ],
  [
    "clipped",
    "Nothing is cut off by the frame edges or overlaps other parts of the block.",
  ],
  [
    "face",
    "The block keeps clear of the presenter's face (eyes, nose, mouth).",
  ],
  [
    "style",
    "It reads as the named look: the layout and motion its summary describes, filled the way it is meant to be.",
  ],
];

const args = parseArgs();
loadEvalEnv();
const input = args._?.[0] ?? process.argv[2];
if (!input || input.startsWith("--"))
  throw new Error(
    "usage: judge.mjs results.jsonl [--runs 1] [--model gpt-5.4]",
  );
const runs = list(args.runs ?? "1").map(Number);
const only = list(args.cases);
const model = args.model ?? process.env.AI_CHIRPY_JUDGE_MODEL ?? "gpt-5.4";
const concurrency = Number(args.concurrency ?? 3);
const out = args.out ?? input.replace(/\.jsonl$/, `.judged.jsonl`);
const reportFile = args.report ?? out.replace(/\.jsonl$/, ".md");
const renders = path.join(path.dirname(path.resolve(out)), "renders");
await fs.mkdir(renders, { recursive: true });

const attempts = (await fs.readFile(input, "utf8"))
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line))
  .filter(
    (a) => runs.includes(a.run) && (!only.length || only.includes(a.case)),
  );
const { cases } = await loadCases({
  only: [...new Set(attempts.map((a) => a.case))],
});
const byID = new Map(cases.map((c) => [c.id, c]));
const prices = await catalog();
const price = prices.get(model);
if (!price)
  console.error(`warning: ${model} has no catalog price; cost will be blank`);

const jobs = [];
for (const attempt of attempts)
  (attempt.plan?.actions ?? []).forEach((call, index) => {
    if (
      call.action === "editor.styles.placeBlock" &&
      blockSpec(call.arguments?.styleID ?? "")
    )
      jobs.push({ attempt, call, index });
  });
console.error(
  `${jobs.length} placed blocks from ${attempts.length} attempts, judged by ${model}`,
);

const results = [];
let next = 0;
await Promise.all(
  Array.from({ length: Math.min(concurrency, jobs.length) }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const result = await judge(job).catch((error) => ({
        case: job.attempt.case,
        run: job.attempt.run,
        error: error.message,
      }));
      results.push(result);
      await fs.appendFile(out, JSON.stringify(result) + "\n");
      console.error(
        `${result.case} #${result.run} ${result.style ?? ""}: ${result.error ?? `${result.total}/10`}` +
          (result.listUsd != null ? ` $${result.listUsd.toFixed(4)}` : ""),
      );
    }
  }),
);

const report = markdown(results);
await fs.writeFile(reportFile, report);
console.log(report);

async function judge({ attempt, call, index }) {
  const block = blockSpec(call.arguments.styleID);
  const file = path.join(
    renders,
    `${attempt.case}-r${attempt.run}-${index}.png`,
  );
  const { usedSample } = await renderPlaced(call.arguments, file);
  const testCase = byID.get(attempt.case);
  const built = testCase?.build();
  const transcript = (built?.context.transcript ?? [])
    .map((run) =>
      run.text
        .replace(/\[[^\]]*\]/g, "")
        .replace(/\(pause [^)]*\)/g, "")
        .replace(/\d+:/g, ""),
    )
    .join(" ")
    .replace(/\s+/g, " ");
  const typed = (built?.messages ?? [])
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join("\n");
  const prompt = [
    `You are checking an animated overlay placed on a creator's talking-head video. The image shows three moments of it side by side (a quarter in, just past half, near the end), drawn over a stand-in presenter.`,
    `Look: ${block.name}. What it is: ${block.summary}`,
    `What the creator said in the video: ${transcript}`,
    `What the creator asked for: ${typed}`,
    `Words placed on it: ${JSON.stringify(call.arguments.content ?? [])}${usedSample ? " (none, so the look's own sample words are drawn)" : ""}`,
    `Score each criterion 0 (fails), 1 (so-so) or 2 (good):`,
    ...RUBRIC.map(([id, text]) => `- ${id}: ${text}`),
    `Reply with JSON only: {"words":n,"readable":n,"clipped":n,"face":n,"style":n,"issues":["short concrete problem", ...]}`,
  ].join("\n\n");
  const image = (await fs.readFile(file)).toString("base64");
  const reply = await complete({
    model,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          {
            type: "image_url",
            image_url: { url: `data:image/png;base64,${image}` },
          },
        ],
      },
    ],
    response_format: { type: "json_object" },
  });
  if (reply.status !== 200)
    throw new Error(
      `judge call ${reply.status} ${JSON.stringify(reply.error)}`,
    );
  const scores = JSON.parse(reply.content.replace(/^```json|```$/g, ""));
  const total = RUBRIC.reduce(
    (sum, [id]) => sum + (Number(scores[id]) || 0),
    0,
  );
  return {
    case: attempt.case,
    run: attempt.run,
    style: block.id,
    render: path.relative(ROOT, file),
    usedSample,
    scores: Object.fromEntries(
      RUBRIC.map(([id]) => [id, Number(scores[id]) || 0]),
    ),
    total,
    issues: scores.issues ?? [],
    elapsedMs: reply.elapsedMs,
    usage: reply.usage,
    listUsd: listCostUsd(reply.usage, price),
  };
}

function markdown(rows) {
  const ok = rows.filter((r) => !r.error);
  const mean = (pick) =>
    ok.length ? ok.reduce((s, r) => s + pick(r), 0) / ok.length : 0;
  const cost = ok.filter((r) => r.listUsd != null);
  const lines = [
    `# Vision judge, ${model}`,
    "",
    `${ok.length} blocks judged${rows.length > ok.length ? `, ${rows.length - ok.length} errors` : ""}. Mean total ${mean((r) => r.total).toFixed(2)} of 10.`,
    cost.length
      ? `List cost per judged block: $${(cost.reduce((s, r) => s + r.listUsd, 0) / cost.length).toFixed(4)} (total $${cost.reduce((s, r) => s + r.listUsd, 0).toFixed(3)}).`
      : "",
    "",
    "| Criterion | Mean (0 to 2) | Blocks scored 0 |",
    "| --- | --- | --- |",
    ...RUBRIC.map(
      ([id]) =>
        `| ${id} | ${mean((r) => r.scores[id]).toFixed(2)} | ${ok.filter((r) => r.scores[id] === 0).length} |`,
    ),
    "",
    "| Case | Run | Look | Total | Issues |",
    "| --- | --- | --- | --- | --- |",
    ...ok
      .sort((a, b) => a.total - b.total || a.case.localeCompare(b.case))
      .map(
        (r) =>
          `| ${r.case} | ${r.run} | ${r.style} | ${r.total} | ${r.issues.join("; ").replace(/\|/g, "/")} |`,
      ),
    ...rows
      .filter((r) => r.error)
      .map((r) => `| ${r.case} | ${r.run} | | error | ${r.error} |`),
    "",
  ];
  return lines.join("\n");
}
