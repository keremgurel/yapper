import { surplusKey } from "@/lib/providers/surplus-key";
import { withProductAnalytics } from "@/lib/analytics/server";
import { auth } from "@clerk/nextjs/server";
import {
  readBoundedJson,
  requestBodyErrorResponse,
} from "@/lib/http/bounded-body";
import {
  guardProviderIngress,
  guardProviderSpend,
} from "@/lib/provider-rate-limit";
import { ensureUser } from "@/lib/db/users";
import { canUsePremium } from "@/lib/billing/gate";
import { sceneModelFailureReason } from "@/lib/studio/scene/scene-model-call";
import { parseLookReviewInput, reviewLook } from "@/lib/chirpy/look-review";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Chirpy's look at the blocks it just placed. Rides along with a plan the
 * creator already paid for, so it charges no credits of its own. */
async function trackedPOST(req: Request): Promise<Response> {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "unauthorized" }, { status: 401 });
  const ingress = await guardProviderIngress(req);
  if (ingress) return ingress;
  try {
    const input = parseLookReviewInput(
      await readBoundedJson(req, { maxBytes: 512 * 1024 }),
    );
    if (!input) return Response.json({ error: "bad_request" }, { status: 400 });
    await ensureUser(userId);
    if (!(await canUsePremium(userId)))
      return Response.json({ error: "not_entitled" }, { status: 402 });
    if (!surplusKey("chirpy"))
      return Response.json({ error: "no_provider" }, { status: 501 });
    const limited = await guardProviderSpend(req, userId, "chirpy-review");
    if (limited) return limited;
    const blocks = await reviewLook(input, req.signal);
    return Response.json({ blocks });
  } catch (error) {
    if (error instanceof Response) return error;
    const bounded = requestBodyErrorResponse(error);
    if (bounded) return bounded;
    console.error("[chirpy/review] failed", {
      reason: error instanceof Error ? error.message : "unknown",
    });
    return Response.json(
      { error: sceneModelFailureReason(error) },
      { status: 502 },
    );
  }
}

export const POST = withProductAnalytics("chirpy_look_reviewed", trackedPOST);
