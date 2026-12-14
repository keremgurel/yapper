import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { register as registerCjs } from "tsx/cjs/api";
import { register as registerEsm } from "tsx/esm/api";
import { loadEvalEnv, ROOT } from "../chirpy-eval/env.mjs";

/**
 * Eval for the line a picked overlay opens Chirpy with
 * (src/lib/chirpy/draft). Each stand-in take is sent once with all its picks,
 * the way the Mac sends looks picked together, through the production
 * draftChirpyLines, and every pick is scored against the sentences it
 * belongs on, or against "nothing fits".
 *
 *   node scripts/chirpy-draft-eval/run.mjs [--runs 2] [--model claude-haiku-5.5] [--single 1]
 *
 * --single sends every pick on its own, the way tiles clicked one after
 * another arrive, with the sentences earlier picks took passed as taken.
 *
 * Prints a table and the measured tokens and list price per pick.
 */
const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, arg, index, all) => {
    if (arg.startsWith("--")) pairs.push([arg.slice(2), all[index + 1]]);
    return pairs;
  }, []),
);
loadEvalEnv();
if (args.model) process.env.AI_CHIRPY_DRAFT_MODEL = args.model;
const runs = Number(args.runs ?? 1);
const single = args.single === "1";

const tsconfig = path.join(ROOT, "scripts/chirpy-eval/tsconfig.eval.json");
process.env.TSX_TSCONFIG_PATH = tsconfig;
registerCjs({ tsconfig });
registerEsm({ tsconfig });
const load = async (file) => {
  const mod = await import(pathToFileURL(path.join(ROOT, file)).href);
  return mod.default ?? mod;
};
const { draftChirpyLines, DRAFT_MODEL } = await load(
  "src/lib/chirpy/draft/draft.ts",
);
const { parseDraftInput } = await load("src/lib/chirpy/draft/input.ts");

const resources = path.join(
  ROOT,
  "native-macos/Sources/YapperNative/Resources",
);
const recipes = JSON.parse(
  fs.readFileSync(path.join(resources, "StyleTemplates/recipes.json"), "utf8"),
).blocks;
const hosted = JSON.parse(
  fs.readFileSync(path.join(resources, "StyleHost/blocks.json"), "utf8"),
).blocks;
const cases = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, "scripts/chirpy-draft-eval/cases.json"),
    "utf8",
  ),
);

/** A look as the Mac sends it (ChirpyDraftRequest.Look). */
function look(name) {
  const recipe = recipes.find((item) => item.id.split(".").pop() === name);
  if (!recipe) throw new Error(`no recipe ${name}`);
  const block = hosted.find((item) => item.id === recipe.id);
  return {
    name,
    title: recipe.name,
    summary: recipe.summary,
    moment: recipe.cue?.moment,
    when: recipe.cue?.when,
    listen: recipe.cue?.listen,
    fields: (block?.content ?? recipe.content).map((field) => ({
      id: field.id,
      label: field.label,
      help: field.help,
      choices: field.choices?.map((choice) =>
        typeof choice === "string" ? choice : choice.value,
      ),
    })),
  };
}

// Every Surplus reply's usage, for the price per pick.
const usages = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const response = await realFetch(input, init);
  if (String(input).endsWith("/chat/completions"))
    response
      .clone()
      .json()
      .then(
        (data) => usages.push(data.usage ?? null),
        () => usages.push(null),
      );
  return response;
};

const PRICE = {
  "claude-haiku-5.5": [0.1, 0.5],
  "gpt-5.6-luna": [0.2, 1.2],
  "gpt-5.4-mini": [0.75, 4.5],
};
const model = process.env.AI_CHIRPY_DRAFT_MODEL ?? DRAFT_MODEL;
const rows = [];
let picks = 0;
let right = 0;
let collisions = 0;
const latencies = [];
for (let run = 0; run < runs; run++) {
  for (const take of cases.takes) {
    const names = Object.keys(take.picks);
    const sentences = take.sentences.map(([start, text]) => ({ start, text }));
    const batches = single ? names.map((name) => [name]) : [names];
    const lines = [];
    const errors = [];
    for (const batch of batches) {
      const taken = lines
        .filter((line) => line.fit)
        .map((line) => line.sentence);
      const input = parseDraftInput({
        looks: batch.map(look),
        sentences,
        taken,
      });
      const started = performance.now();
      try {
        lines.push(...(await draftChirpyLines(input)).lines);
      } catch (error) {
        errors.push(error.message);
      }
      latencies.push(performance.now() - started);
    }
    const reply = { lines, error: errors.join(",") || undefined };
    const used = new Map();
    for (const name of names) {
      const expected = take.picks[name];
      const line = reply.lines.find((item) => item.name === name);
      picks++;
      let ok = false;
      let got = "dropped";
      if (line?.fit) {
        got = `#${line.sentence} "${line.quote}" -> ${line.shows}`;
        ok = expected.includes(line.sentence);
        used.set(line.sentence, (used.get(line.sentence) ?? 0) + 1);
      } else if (line) {
        got = `none: ${line.missing}${line.nearest ? ` (nearest #${line.nearest.sentence} "${line.nearest.quote}")` : ""}`;
        ok = expected.length === 0;
      }
      if (ok) right++;
      rows.push({
        run,
        take: take.id,
        look: name,
        expected: expected.length ? expected.join(",") : "none",
        ok,
        got,
        error: reply.error,
      });
    }
    collisions += [...used.values()].filter((count) => count > 1).length;
  }
}
await new Promise((resolve) => setTimeout(resolve, 200));

for (const row of rows)
  console.log(
    `${row.ok ? "PASS" : "FAIL"}  r${row.run} ${row.take.padEnd(14)} /${row.look.padEnd(16)} want ${row.expected.padEnd(8)} got ${row.got}${row.error ? ` [${row.error}]` : ""}`,
  );
const counted = usages.filter(Boolean);
const input = counted.reduce(
  (sum, usage) => sum + (usage.prompt_tokens ?? 0),
  0,
);
const output = counted.reduce(
  (sum, usage) => sum + (usage.completion_tokens ?? 0),
  0,
);
const reasoning = counted.reduce(
  (sum, usage) =>
    sum + (usage.completion_tokens_details?.reasoning_tokens ?? 0),
  0,
);
const [inPrice, outPrice] = PRICE[model] ?? [NaN, NaN];
const dollars = (input * inPrice + output * outPrice) / 1e6;
console.log(
  `\nmodel ${model}${single ? ", one pick per call" : ", picks of a take together"}: ${right}/${picks} picks right, ${collisions} shared moments`,
);
console.log(
  `calls ${counted.length}, tokens in ${input}, out ${output} (reasoning ${reasoning})`,
);
console.log(
  `list price $${dollars.toFixed(5)} total, $${(dollars / counted.length).toFixed(5)} per call, $${(dollars / picks).toFixed(6)} per pick`,
);
console.log(
  `latency median ${Math.round(latencies.sort((a, b) => a - b)[Math.floor(latencies.length / 2)])} ms, max ${Math.round(Math.max(...latencies))} ms`,
);
