import { auth } from "@clerk/nextjs/server";
import { withProductAnalytics } from "@/lib/analytics/server";
import { canUsePremium } from "@/lib/billing/gate";
import { readBrandOverview } from "@/lib/chirpy/studio/brand/reads";
import { PlanConflict } from "@/lib/chirpy/ledger";
import { withTurnLedger } from "@/lib/chirpy/turn/ledger";
import { runTurnStep, TurnStepError } from "@/lib/chirpy/turn/loop";
import { callTurnModel } from "@/lib/chirpy/turn/model";
import { TURN_MODELS } from "@/lib/chirpy/turn/models";
import { parseTurnRequest } from "@/lib/chirpy/turn/wire";
import { InsufficientCreditsError } from "@/lib/db/credits";
import { ensureUser } from "@/lib/db/users";
import {
  readBoundedJson,
  requestBodyErrorResponse,
} from "@/lib/http/bounded-body";
import {
  guardChirpyTurnStep,
  guardProviderIngress,
  guardProviderSpend,
} from "@/lib/provider-rate-limit";
import { surplusKey } from "@/lib/providers/surplus-key";
import { sceneModelFailureReason } from "@/lib/studio/scene/scene-model-call";

export const runtime = "nodejs";
// A step stops starting model calls 10 s before its 50 s budget runs out.
export const maxDuration = 75;

/** Look results carry up to six stills of 300 KB each. */
const MAX_BODY = 3 * 1024 * 1024;

/**
 * One step of a Chirpy v2 turn (the agent loop in src/lib/chirpy/turn). The
 * Mac posts step 0 with the conversation, then posts the results of each act
 * or look call the server asks for, until the server answers with status
 * "done". Step 0 is charged; a step sent again returns its saved answer.
 */
async function trackedPOST(req: Request): Promise<Response> {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "unauthorized" }, { status: 401 });
  const ingress = await guardProviderIngress(req);
  if (ingress) return ingress;
  try {
    const request = parseTurnRequest(
      await readBoundedJson(req, { maxBytes: MAX_BODY }),
    );
    if (!request)
      return Response.json({ error: "bad_request" }, { status: 400 });
    await ensureUser(userId);
    if (!surplusKey("chirpy"))
      return Response.json({ error: "no_provider" }, { status: 501 });
    // Step 0 is guarded with the charge, inside the ledger. Every later step
    // that can call the model has its own limit, retries included.
    if (request.step > 0 && !request.cancel) {
      const limited = await guardChirpyTurnStep(userId);
      if (limited) return limited;
    }
    const response = await withTurnLedger(
      userId,
      request,
      (previous) =>
        runTurnStep(previous, request, {
          callModel: callTurnModel,
          now: Date.now,
          models: TURN_MODELS,
          brandKit: () => readBrandOverview(userId),
          signal: req.signal,
        }),
      async () => {
        if (!(await canUsePremium(userId)))
          throw Response.json({ error: "not_entitled" }, { status: 402 });
        const limited = await guardProviderSpend(req, userId, "chirpy-plan");
        if (limited) throw limited;
      },
    );
    return Response.json(response);
  } catch (error) {
    if (error instanceof Response) return error;
    const bounded = requestBodyErrorResponse(error);
    if (bounded) return bounded;
    if (error instanceof InsufficientCreditsError)
      return Response.json({ error: "insufficient_credits" }, { status: 402 });
    if (error instanceof PlanConflict)
      return Response.json({ error: "execution_conflict" }, { status: 409 });
    if (error instanceof TurnStepError)
      return Response.json({ error: error.message }, { status: 409 });
    console.error("[chirpy/turn] failed", {
      reason: error instanceof Error ? error.message : "unknown",
      name: error instanceof Error ? error.name : typeof error,
    });
    return Response.json(
      { error: sceneModelFailureReason(error) },
      { status: 502 },
    );
  }
}

export const POST = withProductAnalytics("chirpy_turn_step", trackedPOST);
