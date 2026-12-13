import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, it } from "vitest";
import { Pool } from "pg";
import { PAID_ACTIONS } from "@/lib/billing/paid-actions";
import { withTurnLedger } from "./ledger";
import { newState, type LoopState } from "./state";
import type { TurnRequest, TurnResponse } from "./wire";

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
const user = `chirpy-turn-test-${randomUUID()}`;
const projectID = randomUUID();

const request = (executionID: string, step: number): TurnRequest => ({
  protocolVersion: 2,
  executionID,
  projectID,
  sessionID: randomUUID(),
  revision: 1,
  step,
  context: {},
  catalog: [{ id: "editor.captions.setVisible" }],
  messages: [{ role: "user", content: "hide captions" }],
});

const fakeStep =
  (calls: { count: number }) => async (previous: LoopState | null) => {
    calls.count++;
    const state = previous
      ? structuredClone(previous)
      : newState({
          executionID: "x",
          projectID,
          model: "m",
          now: 0,
          messages: [],
        });
    state.step += 1;
    const response: TurnResponse = {
      status: "client",
      step: state.step,
      calls: [],
      progress: "",
    };
    state.lastResponse = response;
    return { state, response };
  };

const charges = async (executionID: string) =>
  (
    await pool.query(
      "select * from credit_ledger where user_id = $1 and metadata->>'usageId' = $2",
      [user, executionID],
    )
  ).rows;

beforeAll(async () => {
  await pool.query("insert into users(id, credits_balance) values ($1, 20)", [
    user,
  ]);
});
afterAll(async () => {
  await pool.query("delete from users where id = $1", [user]);
  await pool.end();
});

it("charges step 0 once and carries the state to later steps", async () => {
  const id = randomUUID();
  const calls = { count: 0 };
  await withTurnLedger(user, request(id, 0), fakeStep(calls));
  const second = await withTurnLedger(user, request(id, 1), fakeStep(calls));
  expect(second.step).toBe(2);
  expect(calls.count).toBe(2);
  const rows = await charges(id);
  expect(rows).toHaveLength(1);
  expect(rows[0].delta).toBe(-PAID_ACTIONS.chirpy_plan.credits);
});

it("keeps the saved state when a step fails", async () => {
  const id = randomUUID();
  await withTurnLedger(user, request(id, 0), fakeStep({ count: 0 }));
  await expect(
    withTurnLedger(user, request(id, 1), async () => {
      throw new Error("ai_503");
    }),
  ).rejects.toThrow("ai_503");
  const saved = await pool.query(
    "select response from chirpy_plans where execution_id = $1",
    [id],
  );
  expect(saved.rows[0].response.step).toBe(1);
});

it("charges nothing when step 0 fails", async () => {
  const id = randomUUID();
  await expect(
    withTurnLedger(user, request(id, 0), async () => {
      throw new Error("ai_400");
    }),
  ).rejects.toThrow("ai_400");
  expect(await charges(id)).toHaveLength(0);
});

it("refuses a turn whose execution ID belongs to another project", async () => {
  const id = randomUUID();
  await withTurnLedger(user, request(id, 0), fakeStep({ count: 0 }));
  await expect(
    withTurnLedger(
      user,
      { ...request(id, 1), projectID: randomUUID() },
      fakeStep({ count: 0 }),
    ),
  ).rejects.toThrow("execution_conflict");
});
