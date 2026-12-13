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
import { composeBlock } from "@/lib/style-library/compose/compose-block";
import {
  hostedSpec,
  parseComposeInput,
} from "@/lib/style-library/compose/compose-input";

export const runtime = "nodejs";
export const maxDuration = 240;

/** Chirpy writes a new block from a recipe and the creator's brief. No
 * credit charge yet: what to charge waits on a measured call (see the style
 * library docs, "Reshape"). */
async function trackedPOST(req: Request): Promise<Response> {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "unauthorized" }, { status: 401 });
  const ingress = await guardProviderIngress(req);
  if (ingress) return ingress;
  try {
    const input = parseComposeInput(
      await readBoundedJson(req, { maxBytes: 256 * 1024 }),
    );
    if (!input) return Response.json({ error: "bad_request" }, { status: 400 });
    await ensureUser(userId);
    if (!(await canUsePremium(userId)))
      return Response.json({ error: "not_entitled" }, { status: 402 });
    if (!surplusKey("chirpy"))
      return Response.json({ error: "no_provider" }, { status: 501 });
    const limited = await guardProviderSpend(req, userId, "chirpy-compose");
    if (limited) return limited;
    const result = await composeBlock(input, req.signal);
    if (!result.ok)
      return Response.json(
        { error: "refused", problems: result.problems.slice(0, 8) },
        { status: 422 },
      );
    return Response.json({
      hash: result.hash,
      script: result.script,
      source: result.source,
      spec: hostedSpec(result.spec, result.hash),
    });
  } catch (error) {
    if (error instanceof Response) return error;
    const bounded = requestBodyErrorResponse(error);
    if (bounded) return bounded;
    console.error("[chirpy/compose] failed", {
      reason: error instanceof Error ? error.message : "unknown",
    });
    return Response.json(
      { error: sceneModelFailureReason(error) },
      { status: 502 },
    );
  }
}

export const POST = withProductAnalytics("chirpy_block_composed", trackedPOST);
