import { loadCases } from "../cases.mjs";
import { loadPlanner } from "../load-planner.mjs";
import { runTurnAttempt } from "./attempt.mjs";

/**
 * Runs two multi-step cases through the real turn loop and the simulated Mac
 * with a scripted model instead of Surplus: reads, a server-checked act, a
 * look drawn by the style host, and the final-state checks. Free, so run it
 * before paying for a v2 eval.
 *
 *   node --env-file=.env.local scripts/chirpy-eval/turn/self-test.mjs
 */
const OVERLAY = "3C9A1E62-5B7D-4F08-A1C4-9E2D6B0F7A13";
let callNumber = 0;

const reply = (calls, content = "") => ({
  content,
  toolCalls: calls.map(([name, args]) => ({
    id: `call_${callNumber++}`,
    type: "function",
    function: { name, arguments: JSON.stringify(args) },
  })),
  finishReason: calls.length ? "tool_calls" : "stop",
  usage: { promptTokens: 30_000, cachedTokens: 28_000, completionTokens: 300 },
});

const SCRIPTS = {
  "multistep-retake-captions-steps": () => [
    reply([["read_transcript", { firstWord: 15, lastWord: 50 }]]),
    reply([
      [
        "act",
        {
          actions: [
            {
              action: "editor.transcript.setWordRangesKept",
              arguments: { ranges: [{ first: 18, last: 31 }], kept: false },
            },
          ],
        },
      ],
    ]),
    reply([["describe_recipes", { ids: ["cards.step-list"] }]]),
    reply([
      [
        "act",
        {
          actions: [
            {
              action: "editor.captions.setVisible",
              arguments: { visible: true },
            },
            {
              action: "editor.styles.placeBlock",
              arguments: {
                styleID: "cards.step-list",
                at: { kind: "phrase", phrase: "cancel four subscriptions" },
                content: [
                  {
                    field: "items",
                    value:
                      "Cancel forgotten subscriptions\nPay the smallest card first\nOne grocery shop a week",
                  },
                ],
              },
            },
          ],
        },
      ],
    ]),
    reply([["look", { at: [12] }]]),
    reply([], "Cut the restart, turned captions on and added a step list."),
  ],
  "multistep-correction-after-result": () => [
    reply([
      [
        "act",
        {
          actions: [
            {
              action: "editor.styles.setBlock",
              arguments: {
                overlayID: OVERLAY,
                content: [
                  { field: "before", value: "$" },
                  { field: "number", value: "8,400" },
                  { field: "after", value: "paid off" },
                ],
              },
            },
          ],
        },
      ],
    ]),
    reply([], "It now reads $8,400 paid off."),
  ],
};

const planner = await loadPlanner();
const { cases } = await loadCases({
  only: Object.keys(SCRIPTS),
  tags: [],
  payloads: [],
});
let failed = 0;
for (const testCase of cases) {
  const queue = SCRIPTS[testCase.id]();
  const turn = {
    runTurnStep: planner.turn.runTurnStep,
    callTurnModel: async () => {
      const next = queue.shift();
      if (!next) throw new Error("the script ran out of replies");
      return next;
    },
  };
  const attempt = await runTurnAttempt({
    turn,
    testCase,
    model: "claude-sonnet-5.5",
    prices: new Map(),
    run: 1,
    variant: { name: "baseline" },
  });
  if (!attempt.pass) failed++;
  console.log(
    `${attempt.pass ? "pass" : "FAIL"} ${testCase.id}: ${attempt.toolTrace.join(", ")}`,
  );
  for (const failure of attempt.failures) console.log(`  ${failure}`);
}
process.exit(failed ? 1 : 0);
