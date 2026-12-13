import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  canUsePremium: vi.fn(),
  draft: vi.fn(),
  guardDraftSpend: vi.fn(),
  surplusKey: vi.fn(),
}));

vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("@/lib/analytics/server", () => ({
  withProductAnalytics: (_action: string, handler: unknown) => handler,
}));
vi.mock("@/lib/billing/gate", () => ({ canUsePremium: mocks.canUsePremium }));
vi.mock("@/lib/db/users", () => ({ ensureUser: vi.fn() }));
vi.mock("@/lib/providers/surplus-key", () => ({
  surplusKey: mocks.surplusKey,
}));
vi.mock("@/lib/provider-rate-limit", () => ({
  guardProviderIngress: vi.fn().mockResolvedValue(null),
  guardDraftSpend: mocks.guardDraftSpend,
}));
vi.mock("@/lib/chirpy/draft/draft", () => ({
  draftChirpyLines: mocks.draft,
}));

import { POST } from "./route";

const body = {
  looks: [
    {
      name: "versus",
      title: "Versus",
      summary: "Compare two options.",
      fields: [],
    },
  ],
  sentences: [{ start: 0, text: "Consistency beats perfection." }],
};
const post = (payload: unknown) =>
  POST(
    new Request("https://ypr.app/api/chirpy/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );

describe("POST /api/chirpy/draft", () => {
  beforeEach(() => {
    mocks.auth.mockResolvedValue({ userId: "user_1" });
    mocks.canUsePremium.mockResolvedValue(true);
    mocks.surplusKey.mockReturnValue("key");
    mocks.guardDraftSpend.mockResolvedValue(null);
    mocks.draft.mockReset();
  });

  it("answers the lines for the picked looks", async () => {
    const lines = [{ name: "versus", fit: false, missing: "no second option" }];
    mocks.draft.mockResolvedValue({ lines });
    const response = await post(body);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ lines });
    expect(mocks.draft).toHaveBeenCalledTimes(1);
  });

  it("refuses anonymous, malformed and unentitled requests before any model call", async () => {
    mocks.auth.mockResolvedValueOnce({ userId: null });
    expect((await post(body)).status).toBe(401);
    expect((await post({ looks: [] })).status).toBe(400);
    mocks.canUsePremium.mockResolvedValueOnce(false);
    expect((await post(body)).status).toBe(402);
    expect(mocks.draft).not.toHaveBeenCalled();
  });

  it("passes on its own rate limit without calling the model", async () => {
    mocks.guardDraftSpend.mockResolvedValueOnce(
      Response.json({ error: "rate_limited" }, { status: 429 }),
    );
    expect((await post(body)).status).toBe(429);
    expect(mocks.draft).not.toHaveBeenCalled();
  });

  it("reports a provider failure as a 502", async () => {
    mocks.draft.mockRejectedValue(new Error("timeout"));
    const response = await post(body);
    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({ error: "timeout" });
  });
});
