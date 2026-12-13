#!/usr/bin/env node
/**
 * Runs Chirpy's look review (src/lib/chirpy/look-review.ts) on a request the
 * Mac wrote, against the real model, and prints the verdicts with what the
 * call took and cost. `ChirpyPickAcceptanceTests` calls it when
 * CHIRPY_PICK_QA_LOOK is set, so a real take is checked end to end without a
 * signed-in server.
 *
 *   node scripts/chirpy-look/review.mjs request.json
 *
 * Uses the eval harness's environment (SURPLUS_API_KEY only, no database) and
 * its stubbed provider budget.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { register as registerCjs } from "tsx/cjs/api";
import { register as registerEsm } from "tsx/esm/api";
import { ROOT, loadEvalEnv } from "../chirpy-eval/env.mjs";
import { catalog, listCostUsd } from "../chirpy-eval/surplus.mjs";

loadEvalEnv();
const tsconfig = path.join(ROOT, "scripts/chirpy-eval/tsconfig.eval.json");
process.env.TSX_TSCONFIG_PATH = tsconfig;
registerCjs({ tsconfig });
registerEsm({ tsconfig });
const mod = await import(
  pathToFileURL(path.join(ROOT, "src/lib/chirpy/look-review.ts")).href
);
const { parseLookReviewInput, reviewLook } = mod.default ?? mod;

const input = parseLookReviewInput(
  JSON.parse(await fs.readFile(process.argv[2], "utf8")),
);
if (!input) {
  console.error("not a valid look review request");
  process.exit(2);
}

const calls = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const response = await realFetch(url, init);
  if (!response.ok) {
    console.error(
      `gateway ${response.status}: ${(await response.clone().text()).slice(0, 600)}`,
    );
  }
  if (String(url).endsWith("/chat/completions") && response.ok) {
    const body = await response.clone().json();
    calls.push({ model: JSON.parse(init.body).model, usage: body.usage });
  }
  return response;
};

const started = performance.now();
const blocks = await reviewLook(input);
const latencyMs = Math.round(performance.now() - started);
const prices = await catalog();
const listCost = calls.reduce(
  (sum, call) => sum + (listCostUsd(call.usage, prices.get(call.model)) ?? 0),
  0,
);
console.log(
  JSON.stringify({
    blocks,
    measured: {
      latencyMs,
      listCostUsd: Number(listCost.toFixed(5)),
      settledCostUsd: calls.reduce(
        (sum, call) => sum + (call.usage?.buyer_cost_micro ?? 0) / 1e6,
        0,
      ),
      promptTokens: calls.reduce(
        (s, c) => s + (c.usage?.prompt_tokens ?? 0),
        0,
      ),
      completionTokens: calls.reduce(
        (s, c) => s + (c.usage?.completion_tokens ?? 0),
        0,
      ),
      calls: calls.length,
    },
  }),
);
