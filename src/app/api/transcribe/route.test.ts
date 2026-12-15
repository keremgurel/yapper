import { RecoveryAudio } from "@/lib/transcription/recovery-audio";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  duration: vi.fn(),
  protectPendingObject: vi.fn(),
  guardProviderIngress: vi.fn(),
  guardProviderSpend: vi.fn(),
  preflightPaidActionOrResponse: vi.fn(),
  reservePaidActionOrResponse: vi.fn(),
  refundCreditReservation: vi.fn(),
  fetchBoundedJson: vi.fn(),
}));

vi.mock("@/lib/transcription/media-duration", async (original) => ({
  ...(await original<typeof import("@/lib/transcription/media-duration")>()),
  readOwnedAudioDuration: mocks.duration,
}));
vi.mock("@/lib/db/r2-lifecycle", () => ({
  protectPendingObject: mocks.protectPendingObject,
}));

vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("@/lib/provider-rate-limit", () => ({
  guardProviderIngress: mocks.guardProviderIngress,
  guardProviderSpend: mocks.guardProviderSpend,
}));
vi.mock("@/lib/billing/actions", () => ({
  preflightPaidActionOrResponse: mocks.preflightPaidActionOrResponse,
  refundCreditReservation: mocks.refundCreditReservation,
  reservePaidActionOrResponse: mocks.reservePaidActionOrResponse,
}));
vi.mock("@/lib/http/outbound", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/http/outbound")>();
  return { ...actual, fetchBoundedJson: mocks.fetchBoundedJson };
});

const r2 = vi.hoisted(() => ({
  presignView: vi.fn(),
  discardTranscriptionAudio: vi.fn(),
  getObjectBytes: vi.fn(),
}));
const media = vi.hoisted(() => ({ resolveOwnedMediaKey: vi.fn() }));
vi.mock("@/lib/publish/media", () => media);
const submissions = vi.hoisted(() => ({ getOwnedMediaKey: vi.fn() }));

vi.mock("@/lib/db/submissions", () => ({
  getOwnedMediaKey: submissions.getOwnedMediaKey,
}));

vi.mock("@/lib/r2", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/r2")>();
  return {
    ...actual,
    presignView: r2.presignView,
    discardTranscriptionAudio: r2.discardTranscriptionAudio,
    getObjectBytes: r2.getObjectBytes,
  };
});

import { POST } from "./route";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.duration.mockReset().mockResolvedValue(1);
  mocks.fetchBoundedJson.mockReset();
  mocks.protectPendingObject.mockResolvedValue(true);
  vi.unstubAllEnvs();
  mocks.auth.mockResolvedValue({ userId: "user_test" });
  mocks.guardProviderIngress.mockResolvedValue(null);
  mocks.guardProviderSpend.mockResolvedValue(null);
  mocks.preflightPaidActionOrResponse.mockResolvedValue(null);
  mocks.reservePaidActionOrResponse.mockResolvedValue({
    reservation: { balance: 4, reservationId: "reservation_test" },
  });
});

describe("POST /api/transcribe provider deadline", () => {
  const request = (signal?: AbortSignal) =>
    new Request("https://ypr.app/api/transcribe", {
      method: "POST",
      headers: {
        "content-type": "audio/wav",
        "x-audio-duration": "1",
      },
      body: new Uint8Array([1, 2, 3]),
      signal,
    });

  it("uses the bounded reader with the inbound signal", async () => {
    vi.stubEnv("DEEPGRAM_API_KEY", "deepgram_test");
    mocks.fetchBoundedJson.mockResolvedValue({
      response: new Response(null, {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
      data: {
        metadata: { duration: 1 },
        results: { channels: [{ alternatives: [{ words: [] }] }] },
      },
    });
    const req = request();

    const response = await POST(req);

    expect(response.status).toBe(200);
    expect(mocks.fetchBoundedJson).toHaveBeenCalledOnce();
    expect(mocks.fetchBoundedJson.mock.calls[0]?.[2]).toMatchObject({
      maxBytes: 4_000_000,
      signal: req.signal,
    });
    expect(
      mocks.fetchBoundedJson.mock.calls[0]?.[2]?.timeoutMs,
    ).toBeLessThanOrEqual(108_000);
  });

  it("does not start fallback after a provider timeout and refunds", async () => {
    vi.stubEnv("DEEPGRAM_API_KEY", "deepgram_test");
    vi.stubEnv("GROQ_API_KEY", "groq_test");
    const { OutboundHttpError } = await import("@/lib/http/outbound");
    mocks.fetchBoundedJson.mockRejectedValue(new OutboundHttpError("timeout"));

    const response = await POST(request());

    expect(response.status).toBe(504);
    expect(mocks.fetchBoundedJson).toHaveBeenCalledOnce();
    expect(mocks.refundCreditReservation).toHaveBeenCalledOnce();
  });

  it("charges pre-provider work against the shared deadline", async () => {
    vi.stubEnv("DEEPGRAM_API_KEY", "deepgram_test");
    let now = 1_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    mocks.preflightPaidActionOrResponse.mockImplementation(async () => {
      now += 8_000;
      return null;
    });
    mocks.fetchBoundedJson.mockResolvedValue({
      response: new Response(null, {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
      data: { metadata: { duration: 1 } },
    });

    await POST(request());

    expect(mocks.fetchBoundedJson.mock.calls[0]?.[2]?.timeoutMs).toBe(100_000);
  });

  it("rejects a result that resolves as the caller aborts", async () => {
    vi.stubEnv("DEEPGRAM_API_KEY", "deepgram_test");
    vi.stubEnv("GROQ_API_KEY", "groq_test");
    const controller = new AbortController();
    mocks.fetchBoundedJson.mockImplementation(async () => {
      controller.abort("left");
      return {
        response: new Response(null, {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
        data: { metadata: { duration: 1 } },
      };
    });

    const response = await POST(request(controller.signal));

    expect(response.status).toBe(499);
    expect(mocks.fetchBoundedJson).toHaveBeenCalledOnce();
    expect(mocks.refundCreditReservation).toHaveBeenCalledOnce();
  });

  it("bounds and refunds malformed or oversized provider responses", async () => {
    vi.stubEnv("DEEPGRAM_API_KEY", "deepgram_test");
    const { OutboundHttpError } = await import("@/lib/http/outbound");
    mocks.fetchBoundedJson.mockRejectedValue(
      new OutboundHttpError("response_too_large", { limitBytes: 4_000_000 }),
    );

    const response = await POST(request());

    expect(response.status).toBe(502);
    expect(mocks.refundCreditReservation).toHaveBeenCalledOnce();
  });
});

describe("POST /api/transcribe rate-limit placement", () => {
  it("does not consume provider spend when no provider is configured", async () => {
    const response = await POST(
      new Request("https://ypr.app/api/transcribe", {
        method: "POST",
        headers: { "content-type": "audio/wav" },
        body: new Uint8Array([1, 2, 3]),
      }),
    );

    expect(response.status).toBe(501);
    expect(mocks.guardProviderIngress).toHaveBeenCalledOnce();
    expect(mocks.guardProviderSpend).not.toHaveBeenCalled();
  });

  it("rejects an oversized declared body before billing or provider spend", async () => {
    vi.stubEnv("DEEPGRAM_API_KEY", "deepgram_test");
    const response = await POST(
      new Request("https://ypr.app/api/transcribe", {
        method: "POST",
        headers: {
          "content-type": "audio/wav",
          "content-length": "4000001",
        },
        body: new Uint8Array([1]),
      }),
    );

    expect(response.status).toBe(413);
    await expect(response.json()).resolves.toEqual({
      error: "payload_too_large",
      limitBytes: 4_000_000,
    });
    expect(mocks.preflightPaidActionOrResponse).not.toHaveBeenCalled();
    expect(mocks.guardProviderSpend).not.toHaveBeenCalled();
  });

  it("rejects a non-audio media type before billing or provider spend", async () => {
    vi.stubEnv("DEEPGRAM_API_KEY", "deepgram_test");
    const response = await POST(
      new Request("https://ypr.app/api/transcribe", {
        method: "POST",
        headers: { "content-type": "text/plain" },
        body: new Uint8Array([1]),
      }),
    );

    expect(response.status).toBe(415);
    expect(mocks.preflightPaidActionOrResponse).not.toHaveBeenCalled();
    expect(mocks.guardProviderSpend).not.toHaveBeenCalled();
  });

  it.each(["0", "-1", "NaN", "Infinity", "601"])(
    "rejects invalid declared audio duration %s before billing",
    async (duration) => {
      vi.stubEnv("DEEPGRAM_API_KEY", "deepgram_test");
      const response = await POST(
        new Request("https://ypr.app/api/transcribe", {
          method: "POST",
          headers: {
            "content-type": "audio/webm; codecs=opus",
            "x-audio-duration": duration,
          },
          body: new Uint8Array([1]),
        }),
      );

      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toEqual({
        error: "invalid_audio_duration",
      });
      expect(mocks.preflightPaidActionOrResponse).not.toHaveBeenCalled();
      expect(mocks.guardProviderSpend).not.toHaveBeenCalled();
    },
  );

  it("rejects invalid duration without pulling the request body", async () => {
    vi.stubEnv("DEEPGRAM_API_KEY", "deepgram_test");
    const pull = vi.fn();
    const body = new ReadableStream<Uint8Array>(
      {
        pull() {
          pull();
          return new Promise<void>(() => undefined);
        },
      },
      { highWaterMark: 0 },
    );
    const request = new Request("https://ypr.app/api/transcribe", {
      method: "POST",
      headers: {
        "content-type": "audio/wav",
        "x-audio-duration": "601",
      },
      body,
      duplex: "half",
    } as RequestInit & { duplex: "half" });

    const response = await POST(request);

    expect(response.status).toBe(400);
    expect(pull).not.toHaveBeenCalled();
    expect(request.bodyUsed).toBe(false);
    expect(mocks.preflightPaidActionOrResponse).not.toHaveBeenCalled();
    expect(mocks.guardProviderSpend).not.toHaveBeenCalled();
    await request.body?.cancel();
  });

  it("keeps duration optional for short voice-capture requests", async () => {
    const response = await POST(
      new Request("https://ypr.app/api/transcribe", {
        method: "POST",
        headers: { "content-type": "audio/webm" },
        body: new Uint8Array([1]),
      }),
    );

    expect(response.status).toBe(501);
  });

  it.each([
    "audio/x-wav",
    "audio/x-m4a",
    "video/mp4",
    "video/webm",
    "video/quicktime",
  ])(
    "accepts transcript-recovery attachment media type %s",
    async (contentType) => {
      const response = await POST(
        new Request("https://ypr.app/api/transcribe", {
          method: "POST",
          headers: { "content-type": contentType },
          body: new Uint8Array([1]),
        }),
      );

      // With no provider configured, reaching this response proves the body
      // passed media validation instead of being rejected with 415.
      expect(response.status).toBe(501);
      expect(mocks.preflightPaidActionOrResponse).not.toHaveBeenCalled();
      expect(mocks.guardProviderSpend).not.toHaveBeenCalled();
    },
  );
});

describe("POST /api/transcribe with audio already in storage", () => {
  beforeEach(() => {
    vi.stubEnv("DEEPGRAM_API_KEY", "dg_test");
    vi.stubEnv("R2_ENDPOINT", "https://r2.test");
    vi.stubEnv("R2_ACCESS_KEY_ID", "id");
    vi.stubEnv("R2_SECRET_ACCESS_KEY", "secret");
    r2.presignView.mockResolvedValue("https://r2.test/signed-get");
    r2.discardTranscriptionAudio.mockResolvedValue(undefined);
    mocks.duration.mockResolvedValue(10);
    submissions.getOwnedMediaKey.mockResolvedValue(null);
  });

  const stored = (key: string) =>
    new Request("https://ypr.app/api/transcribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key }),
    });

  it("sends stored browser audio to the backup with the correct file type", async () => {
    vi.stubEnv("DEEPGRAM_API_KEY", "");
    vi.stubEnv("GROQ_API_KEY", "groq_test");
    r2.getObjectBytes.mockResolvedValue(new Uint8Array([1, 2, 3]).buffer);
    mocks.fetchBoundedJson.mockResolvedValue({
      response: new Response(null, { status: 200 }),
      data: { duration: 300, words: [{ word: "thought", start: 0, end: 1 }] },
    });
    const response = await POST(
      new Request("https://ypr.app/api/transcribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          key: "u/user_test/asr/abc.m4a",
          contentType: "audio/webm",
        }),
      }),
    );
    expect(response.status).toBe(200);
    const form = mocks.fetchBoundedJson.mock.calls[0]?.[1]?.body as FormData;
    const file = form.get("file") as File;
    expect(file.name).toBe("audio.webm");
    expect(file.type).toBe("audio/webm");
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledWith(
      "u/user_test/asr/abc.m4a",
    );
  });

  const storedChunks = (
    chunks: { key: string; offset: number; duration: number }[],
  ) =>
    new Request("https://ypr.app/api/transcribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chunks }),
    });

  const transcript = {
    metadata: { duration: 12 },
    results: {
      channels: [
        {
          alternatives: [
            {
              words: [
                { word: "hello", punctuated_word: "Hello", start: 0, end: 0.4 },
              ],
            },
          ],
        },
      ],
    },
  };

  it("hands the transcriber a link and never the audio", async () => {
    mocks.fetchBoundedJson.mockResolvedValue({
      response: { ok: true },
      data: transcript,
    });

    const response = await POST(stored("u/user_test/asr/abc.m4a"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      words: [{ text: "Hello", start: 0, end: 0.4 }],
    });
    const [, init] = mocks.fetchBoundedJson.mock.calls[0];
    // A few hundred bytes, whatever the take's length.
    expect(JSON.parse(init.body as string)).toEqual({
      url: "https://r2.test/signed-get",
    });
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledWith(
      "u/user_test/asr/abc.m4a",
    );
  });

  it("transcribes overlapping chunks as one billed take and merges the seam", async () => {
    r2.presignView.mockImplementation(async (key: string) =>
      key.includes("part-1")
        ? "https://r2.test/part-1"
        : "https://r2.test/part-2",
    );
    mocks.fetchBoundedJson.mockImplementation(
      async (_url: URL, init: RequestInit) => ({
        response: { ok: true },
        data: init.body
          ? {
              metadata: { duration: 10 },
              results: {
                channels: [
                  {
                    alternatives: [
                      {
                        words: (init.body as string).includes("part-1")
                          ? [
                              { word: "the", start: 7.4, end: 7.7 },
                              { word: "work", start: 7.7, end: 8.1 },
                            ]
                          : [
                              { word: "the", start: 1.4, end: 1.7 },
                              { word: "work", start: 1.7, end: 2.1 },
                              { word: "stacks", start: 2.1, end: 2.5 },
                            ],
                      },
                    ],
                  },
                ],
              },
            }
          : {},
      }),
    );

    const response = await POST(
      storedChunks([
        { key: "u/user_test/asr/part-1.m4a", offset: 0, duration: 10 },
        { key: "u/user_test/asr/part-2.m4a", offset: 6, duration: 10 },
      ]),
    );

    expect(response.status).toBe(200);
    expect(mocks.reservePaidActionOrResponse).toHaveBeenCalledOnce();
    expect(mocks.fetchBoundedJson).toHaveBeenCalledTimes(2);
    await expect(response.json()).resolves.toMatchObject({
      words: [
        { text: "the", start: 7.4, end: 7.7 },
        { text: "work", start: 7.7, end: 8.1 },
        { text: "stacks", start: 8.1, end: 8.5 },
      ],
    });
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledTimes(2);
  });

  it("refuses a batch containing somebody else's chunk", async () => {
    const response = await POST(
      storedChunks([
        { key: "u/user_test/asr/part-1.m4a", offset: 0, duration: 10 },
        { key: "u/other/asr/part-2.m4a", offset: 6, duration: 10 },
      ]),
    );

    expect(response.status).toBe(400);
    expect(mocks.reservePaidActionOrResponse).not.toHaveBeenCalled();
  });

  it.each([4, 0, undefined])(
    "does not let a complete final chunk hide an earlier decoded duration of %s",
    async (heardSec) => {
      vi.stubEnv("GROQ_API_KEY", "");
      mocks.fetchBoundedJson
        .mockResolvedValueOnce({
          response: { ok: true },
          data: { ...transcript, metadata: { duration: heardSec } },
        })
        .mockResolvedValueOnce({
          response: { ok: true },
          data: { ...transcript, metadata: { duration: 10 } },
        });

      const response = await POST(
        storedChunks([
          { key: "u/user_test/asr/first.m4a", offset: 0, duration: 10 },
          { key: "u/user_test/asr/last.m4a", offset: 6, duration: 10 },
        ]),
      );

      expect(response.status).toBe(502);
      await expect(response.json()).resolves.toMatchObject({
        error: "audio_truncated",
      });
      expect(mocks.refundCreditReservation).toHaveBeenCalledOnce();
      expect(r2.discardTranscriptionAudio).toHaveBeenCalledTimes(2);
    },
  );

  it.each([
    [{ key: "u/user_test/asr/first.m4a", offset: 3, duration: 10 }],
    [
      { key: "u/user_test/asr/first.m4a", offset: 0, duration: 10 },
      { key: "u/user_test/asr/last.m4a", offset: 12, duration: 10 },
    ],
  ])(
    "refuses an upload plan with missing audio coverage: %j",
    async (...chunks) => {
      const response = await POST(storedChunks(chunks));
      expect(response.status).toBe(400);
      expect(mocks.reservePaidActionOrResponse).not.toHaveBeenCalled();
      expect(mocks.fetchBoundedJson).not.toHaveBeenCalled();
    },
  );

  it("refuses a key belonging to somebody else", async () => {
    const response = await POST(stored("u/someone_else/asr/abc.m4a"));

    expect(response.status).toBe(400);
    expect(mocks.fetchBoundedJson).not.toHaveBeenCalled();
    expect(mocks.reservePaidActionOrResponse).not.toHaveBeenCalled();
    expect(r2.discardTranscriptionAudio).not.toHaveBeenCalled();
  });

  it("refuses a key outside the scratch prefix", async () => {
    const response = await POST(stored("u/user_test/recording.m4a"));

    expect(response.status).toBe(400);
    expect(mocks.fetchBoundedJson).not.toHaveBeenCalled();
  });

  it("transcribes an owned Poster master by submission id without deleting it", async () => {
    submissions.getOwnedMediaKey.mockResolvedValue(
      "u/user_test/final-export.mp4",
    );
    mocks.fetchBoundedJson.mockResolvedValue({
      response: { ok: true },
      data: transcript,
    });
    const response = await POST(
      new Request("https://ypr.app/api/transcribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ submissionId: "submission-owned" }),
      }),
    );

    expect(response.status).toBe(200);
    expect(submissions.getOwnedMediaKey).toHaveBeenCalledWith(
      "user_test",
      "submission-owned",
    );
    expect(r2.presignView).toHaveBeenCalledWith(
      "u/user_test/final-export.mp4",
      600,
    );
    expect(r2.discardTranscriptionAudio).not.toHaveBeenCalled();
  });

  it.each([
    ["audio_track_missing", 200],
    ["invalid_audio_duration", 400],
    ["audio_probe_aborted", 400],
  ] as const)(
    "handles owned video probe %s without charging",
    async (error, status) => {
      submissions.getOwnedMediaKey.mockResolvedValue("u/user_test/silent.mp4");
      mocks.duration.mockRejectedValueOnce(new Error(error));
      const response = await POST(
        new Request("https://ypr.app/api/transcribe", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ submissionId: "submission-owned" }),
        }),
      );
      expect(response.status).toBe(status);
      if (status === 200)
        expect(await response.json()).toEqual({
          words: [],
          coverageChecked: false,
        });
      expect(mocks.reservePaidActionOrResponse).not.toHaveBeenCalled();
      expect(mocks.fetchBoundedJson).not.toHaveBeenCalled();
      expect(r2.discardTranscriptionAudio).not.toHaveBeenCalled();
    },
  );

  it("still rejects a scratch audio recording without an audio track", async () => {
    mocks.duration.mockRejectedValueOnce(new Error("audio_track_missing"));
    const response = await POST(stored("u/user_test/asr/no-audio.m4a"));
    expect(response.status).toBe(400);
    expect(mocks.reservePaidActionOrResponse).not.toHaveBeenCalled();
    expect(mocks.fetchBoundedJson).not.toHaveBeenCalled();
  });

  it("does not charge or transcribe a master released between lookup and its lease", async () => {
    submissions.getOwnedMediaKey.mockResolvedValue(
      "u/user_test/final-export.mp4",
    );
    mocks.protectPendingObject.mockResolvedValue(false);
    const response = await POST(
      new Request("https://ypr.app/api/transcribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ submissionId: "submission-owned" }),
      }),
    );
    expect(response.status).toBe(409);
    expect(mocks.reservePaidActionOrResponse).not.toHaveBeenCalled();
    expect(mocks.fetchBoundedJson).not.toHaveBeenCalled();
    expect(r2.discardTranscriptionAudio).not.toHaveBeenCalled();
  });

  it("refuses a Poster submission that the signed-in user does not own", async () => {
    const response = await POST(
      new Request("https://ypr.app/api/transcribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ submissionId: "submission-other" }),
      }),
    );

    expect(response.status).toBe(400);
    expect(mocks.fetchBoundedJson).not.toHaveBeenCalled();
    expect(r2.discardTranscriptionAudio).not.toHaveBeenCalled();
  });

  it("transcribes an owned imported master without deleting it", async () => {
    media.resolveOwnedMediaKey.mockResolvedValue({
      ok: true,
      mediaKey: "u/user_test/import.mp4",
    });
    mocks.fetchBoundedJson.mockResolvedValue({
      response: { ok: true },
      data: transcript,
    });
    const response = await POST(
      new Request("https://ypr.app/api/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaKey: "u/user_test/import.mp4" }),
      }),
    );
    expect(response.status).toBe(200);
    expect(media.resolveOwnedMediaKey).toHaveBeenCalledWith("user_test", {
      mediaKey: "u/user_test/import.mp4",
    });
    expect(r2.presignView).toHaveBeenCalledWith("u/user_test/import.mp4", 600);
    expect(r2.discardTranscriptionAudio).not.toHaveBeenCalled();
  });
  it("rejects unowned imported media before transcription or billing", async () => {
    media.resolveOwnedMediaKey.mockResolvedValue({
      ok: false,
      error: "forbidden",
      status: 403,
    });
    const response = await POST(
      new Request("https://ypr.app/api/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaKey: "u/other/import.mp4" }),
      }),
    );
    expect(response.status).toBe(403);
    expect(mocks.reservePaidActionOrResponse).not.toHaveBeenCalled();
    expect(mocks.fetchBoundedJson).not.toHaveBeenCalled();
  });

  it("throws the audio away even when the transcriber fails", async () => {
    mocks.fetchBoundedJson.mockResolvedValue({
      response: { ok: false, status: 500 },
      data: {},
    });

    const response = await POST(stored("u/user_test/asr/abc.m4a"));

    expect(response.status).toBe(502);
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledWith(
      "u/user_test/asr/abc.m4a",
    );
    expect(mocks.refundCreditReservation).toHaveBeenCalled();
  });
});

describe("acoustic coverage and short-context recovery", () => {
  const key = (name: string) => `u/user_test/asr/${name}.m4a`;
  const plan = {
    chunks: [{ key: key("primary"), offset: 0, duration: 10 }],
    recoveryChunks: [{ key: key("recovery"), offset: 0, duration: 10 }],
    speech: [[2, 2.75]],
  };
  const request = (body: unknown = plan) =>
    new Request("https://ypr.app/api/transcribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  beforeEach(() => {
    vi.stubEnv("DEEPGRAM_API_KEY", "dg_test");
    vi.stubEnv("R2_ENDPOINT", "https://r2.test");
    vi.stubEnv("R2_ACCESS_KEY_ID", "id");
    vi.stubEnv("R2_SECRET_ACCESS_KEY", "secret");
    r2.presignView.mockImplementation(
      async (key: string) => `https://r2.test/${key}`,
    );
    r2.discardTranscriptionAudio.mockResolvedValue(undefined);
    mocks.duration.mockResolvedValue(10);
  });
  const provider = (
    words: { word: string; start: number; end: number }[],
    duration = 10,
  ) => ({
    response: { ok: true },
    data: {
      metadata: { duration },
      results: { channels: [{ alternatives: [{ words }] }] },
    },
  });

  const onDemand = {
    ...plan,
    recoveryChunks: [
      { key: key("primary"), offset: 0, duration: 10, fromMain: true },
    ],
  };

  it("only extracts selected missing speech, restoring the packet clock and discarding once", async () => {
    const bytes = new Uint8Array([1, 2, 3]).buffer;
    const extract = vi
      .spyOn(RecoveryAudio.prototype, "excerpt")
      .mockResolvedValue({ bytes, shift: -0.01 });
    try {
      mocks.fetchBoundedJson.mockResolvedValueOnce(
        provider([{ word: "heard", start: 2, end: 2.75 }]),
      );
      expect((await POST(request(onDemand))).status).toBe(200);
      expect(extract).not.toHaveBeenCalled();
      mocks.fetchBoundedJson
        .mockResolvedValueOnce(provider([]))
        .mockResolvedValueOnce(
          provider([{ word: "recovered", start: 2.01, end: 2.76 }]),
        );
      const result = await POST(request(onDemand));
      expect(result.status).toBe(200);
      const { words } = await result.json();
      expect(words[0].start).toBeCloseTo(2);
      expect(words[0].end).toBeCloseTo(2.75);
      expect(extract).toHaveBeenCalledExactlyOnceWith(
        "https://r2.test/" + key("primary"),
        0,
        10,
      );
      expect(mocks.fetchBoundedJson.mock.calls.at(-1)?.[1].body).toBe(bytes);
      expect(mocks.reservePaidActionOrResponse).toHaveBeenCalledTimes(2);
      expect(r2.discardTranscriptionAudio).toHaveBeenCalledTimes(2);
    } finally {
      extract.mockRestore();
    }
  });

  it("rejects recovery pointers outside the original upload and its declared interval", async () => {
    for (const change of [
      { key: key("other") },
      { key: "u/else/asr/main.m4a" },
      { offset: 2 },
      { fromMain: "true" },
    ]) {
      const response = await POST(
        request({
          ...plan,
          recoveryChunks: [{ ...onDemand.recoveryChunks[0], ...change }],
        }),
      );
      expect(response.status).toBe(400);
    }
    expect(mocks.reservePaidActionOrResponse).not.toHaveBeenCalled();
  });

  it("repairs a successful but incomplete primary result under one reservation", async () => {
    mocks.fetchBoundedJson.mockImplementation(async (url: URL) =>
      provider(
        url.searchParams.get("model") === "nova-2"
          ? [{ word: "recovered", start: 2, end: 2.75 }]
          : [{ word: "original", start: 1, end: 1.5 }],
      ),
    );
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      coverageChecked: true,
      words: [
        { text: "original", start: 1, end: 1.5 },
        { text: "recovered", start: 2, end: 2.75 },
      ],
    });
    expect(mocks.fetchBoundedJson).toHaveBeenCalledTimes(2);
    expect(mocks.reservePaidActionOrResponse).toHaveBeenCalledOnce();
    expect(mocks.refundCreditReservation).not.toHaveBeenCalled();
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledTimes(2);
  });

  it("refuses unresolved speech, refunds once, and cleans up all excerpts", async () => {
    mocks.fetchBoundedJson.mockResolvedValue(provider([]));
    const response = await POST(request());
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({
      error: "transcription_incomplete",
      missing: [[2, 2.75]],
    });
    expect(mocks.refundCreditReservation).toHaveBeenCalledOnce();
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledTimes(2);
  });

  it("does not spend provider calls on already covered speech", async () => {
    mocks.fetchBoundedJson.mockResolvedValue(
      provider([{ word: "covered", start: 2, end: 2.75 }]),
    );
    expect((await POST(request())).status).toBe(200);
    expect(mocks.fetchBoundedJson).toHaveBeenCalledOnce();
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledTimes(2);
  });

  it("returns the reported half-second gap for a client that preserves uncertain audio", async () => {
    mocks.duration.mockImplementation(async (url: string) =>
      url.includes("primary") ? 540 : 10,
    );
    mocks.fetchBoundedJson.mockImplementation(async (_url, init) => {
      const recovery = JSON.parse(init.body).url.includes("recovery");
      return provider(
        recovery ? [] : [{ word: "original", start: 520, end: 521 }],
        recovery ? 10 : 540,
      );
    });
    const response = await POST(
      request({
        chunks: [{ key: key("primary"), offset: 0, duration: 540 }],
        recoveryChunks: [{ key: key("recovery"), offset: 520, duration: 10 }],
        speech: [[525.625, 526.125]],
        preserveUnresolvedSpeech: true,
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      words: [{ text: "original", start: 520, end: 521 }],
      coverageChecked: true,
      unresolvedSpeech: [[525.625, 526.125]],
    });
    expect(mocks.fetchBoundedJson).toHaveBeenCalledTimes(3);
    expect(mocks.reservePaidActionOrResponse).toHaveBeenCalledOnce();
    expect(mocks.refundCreditReservation).not.toHaveBeenCalled();
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledTimes(2);
  });

  it("uses Whisper on a short excerpt after both Deepgram models miss speech", async () => {
    vi.stubEnv("GROQ_API_KEY", "groq_test");
    r2.getObjectBytes.mockResolvedValue(new ArrayBuffer(3));
    mocks.fetchBoundedJson.mockImplementation(async (url) =>
      String(url).includes("groq.com")
        ? {
            response: { ok: true },
            data: {
              duration: 10,
              words: [{ word: "recovered", start: 2, end: 2.75 }],
            },
          }
        : provider([{ word: "original", start: 1, end: 1.5 }]),
    );
    const response = await POST(
      request({ ...plan, preserveUnresolvedSpeech: true }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      unresolvedSpeech: [],
      words: [
        { text: "original", start: 1, end: 1.5 },
        { text: "recovered", start: 2, end: 2.75 },
      ],
    });
    expect(r2.getObjectBytes).toHaveBeenCalledExactlyOnceWith(key("recovery"));
    expect(mocks.reservePaidActionOrResponse).toHaveBeenCalledOnce();
    expect(mocks.refundCreditReservation).not.toHaveBeenCalled();
  });

  it("preserves usable words and uncertain audio when optional recovery times out", async () => {
    const { OutboundHttpError } = await import("@/lib/http/outbound");
    mocks.fetchBoundedJson
      .mockResolvedValueOnce(
        provider([{ word: "original", start: 1, end: 1.5 }]),
      )
      .mockRejectedValue(new OutboundHttpError("timeout"));
    const response = await POST(
      request({ ...plan, preserveUnresolvedSpeech: true }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      unresolvedSpeech: [[2, 2.75]],
    });
    expect(mocks.refundCreditReservation).not.toHaveBeenCalled();
  });

  it("does not downgrade a recovery cancellation to a charged success", async () => {
    const { OutboundHttpError } = await import("@/lib/http/outbound");
    mocks.fetchBoundedJson
      .mockResolvedValueOnce(
        provider([{ word: "original", start: 1, end: 1.5 }]),
      )
      .mockRejectedValue(new OutboundHttpError("aborted"));
    const response = await POST(
      request({ ...plan, preserveUnresolvedSpeech: true }),
    );
    expect(response.status).toBe(499);
    expect(mocks.refundCreditReservation).toHaveBeenCalledOnce();
    expect(mocks.fetchBoundedJson).toHaveBeenCalledTimes(2);
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledTimes(2);
  });

  it("keeps successful recovery excerpts when another excerpt times out", async () => {
    mocks.duration.mockImplementation(async (url: string) =>
      url.includes("primary") ? 10 : 5,
    );
    const { OutboundHttpError } = await import("@/lib/http/outbound");
    mocks.fetchBoundedJson.mockImplementation(async (_url, init) => {
      const url = JSON.parse(init.body).url as string;
      if (url.includes("failed")) throw new OutboundHttpError("timeout");
      if (url.includes("recovery"))
        return provider([{ word: "recovered", start: 2, end: 2.75 }], 5);
      return provider([{ word: "original", start: 1, end: 1.5 }]);
    });
    const response = await POST(
      request({
        chunks: plan.chunks,
        recoveryChunks: [
          { key: key("recovery"), offset: 0, duration: 5 },
          { key: key("failed"), offset: 5, duration: 5 },
        ],
        speech: [
          [2, 2.75],
          [7, 7.75],
        ],
        preserveUnresolvedSpeech: true,
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      words: [
        { text: "original", start: 1, end: 1.5 },
        { text: "recovered", start: 2, end: 2.75 },
      ],
      unresolvedSpeech: [[7, 7.75]],
    });
    expect(mocks.refundCreditReservation).not.toHaveBeenCalled();
  });

  it("does not hide a truncated excerpt behind another excerpt's timeout", async () => {
    const { OutboundHttpError } = await import("@/lib/http/outbound");
    mocks.fetchBoundedJson.mockImplementation(async (_url, init) => {
      const url = JSON.parse(init.body).url as string;
      if (url.includes("failed")) throw new OutboundHttpError("timeout");
      if (url.includes("truncated")) return provider([], 1);
      return provider([{ word: "original", start: 1, end: 1.5 }]);
    });
    const response = await POST(
      request({
        chunks: plan.chunks,
        recoveryChunks: [
          { key: key("failed"), offset: 0, duration: 5 },
          { key: key("truncated"), offset: 5, duration: 5 },
        ],
        speech: [
          [2, 2.75],
          [7, 7.75],
        ],
        preserveUnresolvedSpeech: true,
      }),
    );
    expect(response.status).toBe(502);
    expect(mocks.refundCreditReservation).toHaveBeenCalledOnce();
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledTimes(3);
  });

  it("still refuses and refunds a completely empty transcript", async () => {
    mocks.fetchBoundedJson.mockResolvedValue(provider([]));
    expect(
      (await POST(request({ ...plan, preserveUnresolvedSpeech: true }))).status,
    ).toBe(422);
    expect(mocks.refundCreditReservation).toHaveBeenCalledOnce();
  });

  it("does not accept truncated recovery audio as acoustic uncertainty", async () => {
    mocks.fetchBoundedJson
      .mockResolvedValueOnce(
        provider([{ word: "original", start: 1, end: 1.5 }]),
      )
      .mockResolvedValue(provider([], 1));
    expect(
      (await POST(request({ ...plan, preserveUnresolvedSpeech: true }))).status,
    ).toBe(502);
    expect(mocks.refundCreditReservation).toHaveBeenCalledOnce();
  });

  it.each([
    {
      ...plan,
      recoveryChunks: [
        { key: "u/other/asr/stolen.m4a", offset: 0, duration: 10 },
      ],
    },
    {
      ...plan,
      recoveryChunks: [{ key: key("primary"), offset: 0, duration: 10 }],
    },
    { ...plan, speech: [[3, 2]] },
    {
      ...plan,
      speech: [
        [1, 3],
        [2, 4],
      ],
    },
    { ...plan, speech: [[0, 12]] },
  ])("validates recovery plans before billing", async (body) => {
    expect((await POST(request(body))).status).toBe(400);
    expect(mocks.reservePaidActionOrResponse).not.toHaveBeenCalled();
    expect(mocks.fetchBoundedJson).not.toHaveBeenCalled();
  });
});

it("bills the probed media duration rather than a smaller client claim", async () => {
  vi.stubEnv("DEEPGRAM_API_KEY", "test");
  mocks.duration.mockResolvedValue(181);
  mocks.fetchBoundedJson.mockResolvedValue({
    response: { ok: true },
    data: {
      metadata: { duration: 181 },
      results: {
        channels: [
          { alternatives: [{ words: [{ word: "hello", start: 0, end: 1 }] }] },
        ],
      },
    },
  });
  const response = await POST(
    new Request("https://ypr.app/api/transcribe", {
      method: "POST",
      headers: { "content-type": "audio/wav", "x-audio-duration": "1" },
      body: new Uint8Array([1]),
    }),
  );
  expect(response.status).toBe(200);
  expect(mocks.reservePaidActionOrResponse).toHaveBeenCalledWith(
    "user_test",
    "transcribe",
    { quantity: 2 },
  );
});
it("refuses unreadable media before charging or calling transcription", async () => {
  vi.stubEnv("DEEPGRAM_API_KEY", "test");
  mocks.duration.mockRejectedValue(new Error("invalid media"));
  const response = await POST(
    new Request("https://ypr.app/api/transcribe", {
      method: "POST",
      headers: { "content-type": "audio/wav" },
      body: new Uint8Array([1]),
    }),
  );
  expect(response.status).toBe(400);
  expect(mocks.reservePaidActionOrResponse).not.toHaveBeenCalled();
  expect(mocks.fetchBoundedJson).not.toHaveBeenCalled();
});

describe("POST /api/transcribe with ElevenLabs offered first", () => {
  const SCRIBE = "https://api.elevenlabs.io/v1/speech-to-text";
  const scribeReply = {
    response: new Response(null, { status: 200 }),
    data: {
      audio_duration_secs: 10,
      words: [
        { text: "Hello", start: 0, end: 0.4, type: "word" },
        { text: " ", start: 0.4, end: 0.5, type: "spacing" },
      ],
    },
  };
  const deepgramReply = {
    response: { ok: true },
    data: {
      metadata: { duration: 10 },
      results: {
        channels: [
          {
            alternatives: [
              {
                words: [
                  { word: "hi", punctuated_word: "Hi.", start: 0, end: 0.3 },
                ],
              },
            ],
          },
        ],
      },
    },
  };
  const urls = () =>
    mocks.fetchBoundedJson.mock.calls.map(([url]) => String(url).split("?")[0]);
  const stored = (body: Record<string, unknown>) =>
    new Request("https://ypr.app/api/transcribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });

  beforeEach(() => {
    vi.stubEnv("DEEPGRAM_API_KEY", "dg_test");
    vi.stubEnv("ELEVENLABS_API_KEY", "el_test");
    vi.stubEnv("TRANSCRIPTION_PRIMARY", "elevenlabs");
    vi.stubEnv("R2_ENDPOINT", "https://r2.test");
    vi.stubEnv("R2_ACCESS_KEY_ID", "id");
    vi.stubEnv("R2_SECRET_ACCESS_KEY", "secret");
    r2.presignView.mockResolvedValue("https://r2.test/signed-get");
    r2.discardTranscriptionAudio.mockResolvedValue(undefined);
    r2.getObjectBytes.mockResolvedValue(new Uint8Array([1, 2, 3]).buffer);
    mocks.duration.mockResolvedValue(10);
    submissions.getOwnedMediaKey.mockResolvedValue(null);
  });

  it("transcribes a stored take with Scribe and never calls Deepgram", async () => {
    mocks.fetchBoundedJson.mockResolvedValue(scribeReply);
    const response = await POST(stored({ key: "u/user_test/asr/abc.m4a" }));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      words: [{ text: "Hello", start: 0, end: 0.4 }],
    });
    expect(urls()).toEqual([SCRIBE]);
    const init = mocks.fetchBoundedJson.mock.calls[0][1];
    expect(init.headers).toEqual({ "xi-api-key": "el_test" });
    expect((init.body as FormData).getAll("keyterms")).toEqual([
      "CELPIP",
      "Yapper",
    ]);
    expect(r2.discardTranscriptionAudio).toHaveBeenCalledWith(
      "u/user_test/asr/abc.m4a",
    );
  });

  it("falls back to Deepgram when Scribe fails, under one reservation", async () => {
    mocks.fetchBoundedJson
      .mockResolvedValueOnce({
        response: new Response(null, { status: 429 }),
        data: {},
      })
      .mockResolvedValueOnce(deepgramReply);
    const response = await POST(stored({ key: "u/user_test/asr/abc.m4a" }));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      words: [{ text: "Hi.", start: 0, end: 0.3 }],
    });
    expect(urls()).toEqual([SCRIBE, "https://api.deepgram.com/v1/listen"]);
    expect(mocks.reservePaidActionOrResponse).toHaveBeenCalledTimes(1);
    expect(mocks.refundCreditReservation).not.toHaveBeenCalled();
  });

  it("leaves a take on Deepgram while the flag is off, key or no key", async () => {
    vi.stubEnv("TRANSCRIPTION_PRIMARY", "");
    mocks.fetchBoundedJson.mockResolvedValue(deepgramReply);
    const response = await POST(stored({ key: "u/user_test/asr/abc.m4a" }));
    expect(response.status).toBe(200);
    expect(urls()).toEqual(["https://api.deepgram.com/v1/listen"]);
  });

  it("keeps a Poster master on Deepgram's link route", async () => {
    submissions.getOwnedMediaKey.mockResolvedValue(
      "u/user_test/final-export.mp4",
    );
    mocks.fetchBoundedJson.mockResolvedValue(deepgramReply);
    const response = await POST(stored({ submissionId: "submission-owned" }));
    expect(response.status).toBe(200);
    expect(urls()).toEqual(["https://api.deepgram.com/v1/listen"]);
    expect(r2.getObjectBytes).not.toHaveBeenCalled();
  });

  it("refuses a Scribe reply that heard less audio than the piece holds", async () => {
    vi.stubEnv("DEEPGRAM_API_KEY", "");
    mocks.fetchBoundedJson.mockResolvedValue({
      ...scribeReply,
      data: { ...scribeReply.data, audio_duration_secs: 4 },
    });
    const response = await POST(
      stored({
        chunks: [{ key: "u/user_test/asr/a.m4a", offset: 0, duration: 10 }],
      }),
    );
    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      error: "audio_truncated",
    });
    expect(mocks.refundCreditReservation).toHaveBeenCalledTimes(1);
  });
});
