import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { deductWithinTx } from "@/lib/db/credits";
import { chirpyPlans } from "@/lib/db/schema";
import { PAID_ACTIONS } from "@/lib/billing/actions";
import { PlanConflict } from "../ledger";
import type { LoopState } from "./state";
import type { TurnRequest, TurnResponse } from "./wire";

/**
 * The saved state of a v2 turn, one row per execution in chirpy_plans (the
 * v1 plan ledger's table, so an execution ID is either a plan or a turn,
 * never both). Each step runs under the same advisory lock v1 uses, reads
 * the row, runs, and writes the new state in one transaction: a step that
 * throws leaves the saved state as it was, so the Mac can send it again.
 *
 * Step 0 charges the turn (the same credits as a v1 plan) and inserts the
 * row; a step 0 that fails rolls the charge back. Later steps are free.
 */
export async function withTurnLedger(
  userId: string,
  request: TurnRequest,
  step: (
    previous: LoopState | null,
  ) => Promise<{ state: LoopState; response: TurnResponse }>,
  beforeCharge?: () => Promise<void>,
): Promise<TurnResponse> {
  const fingerprint = `turn:v2:${request.projectID}`;
  return getDb().transaction(async (tx) => {
    await tx.execute(sql`SET LOCAL statement_timeout = '58s'`);
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtext(${userId}), hashtext(${request.executionID}))`,
    );
    const [existing] = await tx
      .select()
      .from(chirpyPlans)
      .where(
        and(
          eq(chirpyPlans.userId, userId),
          eq(chirpyPlans.executionId, request.executionID),
        ),
      );
    if (existing && existing.fingerprint !== fingerprint)
      throw new PlanConflict("execution_conflict");
    const previous = existing
      ? (existing.response as unknown as LoopState)
      : null;
    if (!previous && request.step === 0) {
      await beforeCharge?.();
      await deductWithinTx(tx, userId, PAID_ACTIONS.chirpy_plan.credits, {
        metadata: {
          action: "chirpy_plan",
          usageId: request.executionID,
          projectId: request.projectID,
          turn: true,
        },
      });
    }
    const { state, response } = await step(previous);
    const saved = state as unknown as Record<string, unknown>;
    if (existing)
      await tx
        .update(chirpyPlans)
        .set({ response: saved })
        .where(
          and(
            eq(chirpyPlans.userId, userId),
            eq(chirpyPlans.executionId, request.executionID),
          ),
        );
    else
      await tx.insert(chirpyPlans).values({
        userId,
        executionId: request.executionID,
        projectId: request.projectID,
        fingerprint,
        response: saved,
      });
    return response;
  });
}
