#!/usr/bin/env node
/**
 * Writes one block with Chirpy's compose call (src/lib/style-library/compose)
 * against the real model, saves what came back and prints what it took and
 * cost. `source.json` is the block as the Mac stores it; ChirpyPickAcceptanceTests
 * draws it on a real take with CHIRPY_PICK_QA_COMPOSED.
 *
 *   node scripts/chirpy-compose/compose.mjs <baseStyleID> "<brief>" <outDir>
 *
 * Uses the eval harness's environment (SURPLUS_API_KEY only, no database).
 */
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { register as registerCjs } from "tsx/cjs/api";
import { register as registerEsm } from "tsx/esm/api";
import { ROOT, loadEvalEnv } from "../chirpy-eval/env.mjs";
import { catalog, listCostUsd } from "../chirpy-eval/surplus.mjs";

const [baseStyleID, brief, outDir] = process.argv.slice(2);
if (!baseStyleID || !brief || !outDir) {
  console.error('usage: compose.mjs <baseStyleID> "<brief>" <outDir>');
  process.exit(2);
}
loadEvalEnv();
const tsconfig = path.join(ROOT, "scripts/chirpy-eval/tsconfig.eval.json");
process.env.TSX_TSCONFIG_PATH = tsconfig;
registerCjs({ tsconfig });
registerEsm({ tsconfig });
const mod = await import(
  pathToFileURL(
    path.join(ROOT, "src/lib/style-library/compose/compose-block.ts"),
  ).href
);
const { composeBlock, COMPOSE_MODEL } = mod.default ?? mod;
const inputMod = await import(
  pathToFileURL(
    path.join(ROOT, "src/lib/style-library/compose/compose-input.ts"),
  ).href
);
const { hostedSpec } = inputMod.default ?? inputMod;

const calls = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const response = await realFetch(url, init);
  if (!response.ok)
    console.error(
      `gateway ${response.status}: ${(await response.clone().text()).slice(0, 400)}`,
    );
  else if (String(url).endsWith("/chat/completions")) {
    const body = await response.clone().json();
    calls.push({ model: JSON.parse(init.body).model, usage: body.usage });
  }
  return response;
};

const started = performance.now();
const result = await composeBlock({ brief, baseStyleID });
const latencyMs = Math.round(performance.now() - started);
const prices = await catalog();
await fs.mkdir(outDir, { recursive: true });
if (result.ok) {
  await fs.writeFile(path.join(outDir, "block.tsx"), result.source);
  await fs.writeFile(
    path.join(outDir, "composed.json"),
    JSON.stringify(
      { hash: result.hash, script: result.script, spec: result.spec },
      null,
      2,
    ),
  );
  await fs.writeFile(
    path.join(outDir, "source.json"),
    JSON.stringify({
      hash: result.hash,
      script: result.script,
      spec: hostedSpec(result.spec, result.hash),
      code: result.source,
    }),
  );
}
const measured = {
  model: COMPOSE_MODEL(),
  ok: result.ok,
  problems: result.ok ? [] : result.problems,
  latencyMs,
  calls: calls.length,
  listCostUsd: Number(
    calls
      .reduce((s, c) => s + (listCostUsd(c.usage, prices.get(c.model)) ?? 0), 0)
      .toFixed(4),
  ),
  settledCostUsd: calls.reduce(
    (s, c) => s + (c.usage?.buyer_cost_micro ?? 0) / 1e6,
    0,
  ),
  promptTokens: calls.reduce((s, c) => s + (c.usage?.prompt_tokens ?? 0), 0),
  completionTokens: calls.reduce(
    (s, c) => s + (c.usage?.completion_tokens ?? 0),
    0,
  ),
};
await fs.writeFile(
  path.join(outDir, "measured.json"),
  JSON.stringify(measured, null, 2),
);
console.log(JSON.stringify(measured));
