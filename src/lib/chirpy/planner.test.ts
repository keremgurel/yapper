import { expect, it, vi } from "vitest";
import { planChirpy } from "./planner";
import { callSceneModel } from "@/lib/studio/scene/scene-model-call";
import type { PlanInput } from "./protocol";
vi.mock("@/lib/studio/scene/scene-model-call", () => ({
  callSceneModel: vi.fn(),
}));
it("sends the selected overlay image as vision input without duplicating base64 in text", async () => {
  vi.mocked(callSceneModel).mockResolvedValue({
    content: '{"message":"Which section?","actions":[]}',
  });
  const input: PlanInput = {
    protocolVersion: 1,
    executionID: "33333333-3333-4333-8333-333333333333",
    projectID: "11111111-1111-4111-8111-111111111111",
    sessionID: "22222222-2222-4222-8222-222222222222",
    revision: 1,
    context: {
      selectedOverlayImage: { overlayID: "overlay", jpeg: "/9j/AA==" },
    },
    catalog: [{ id: "editor.overlays.zoom" }],
    messages: [{ role: "user", content: "Zoom into this" }],
  };
  await planChirpy(input);
  const request = vi.mocked(callSceneModel).mock.calls[0][0];
  expect(request.images).toEqual(["/9j/AA=="]);
  expect(request.user).not.toContain("/9j/AA==");
  expect(request.reference).toContain("editor.overlays.zoom");
});

it("sends the stills of the moment as low-detail images after the overlay image", async () => {
  vi.mocked(callSceneModel).mockClear();
  vi.mocked(callSceneModel).mockResolvedValue({
    content: '{"message":"Placed.","actions":[]}',
  });
  const input: PlanInput = {
    protocolVersion: 1,
    executionID: "33333333-3333-4333-8333-333333333333",
    projectID: "11111111-1111-4111-8111-111111111111",
    sessionID: "22222222-2222-4222-8222-222222222222",
    revision: 1,
    context: {
      selectedOverlayImage: { overlayID: "overlay", jpeg: "/9j/AA==" },
      momentFrames: [
        {
          at: 18.5,
          jpeg: "/9j/BB==",
          faces: [{ x: 0.3, y: 0.2, width: 0.4, height: 0.2 }],
          captionCenterY: 0.75,
        },
      ],
    },
    catalog: [{ id: "editor.styles.placeBlock" }],
    messages: [
      { role: "user", content: "Use /stat-roll when I say 40% (0:18)." },
    ],
  };
  await planChirpy(input);
  const request = vi.mocked(callSceneModel).mock.calls[0][0];
  expect(request.images).toEqual([
    "/9j/AA==",
    { jpeg: "/9j/BB==", detail: "low" },
  ]);
  expect(request.user).not.toContain("/9j/BB==");
  const sent = JSON.parse(request.user);
  expect(sent.context.momentFrames.frames).toEqual([
    {
      at: 18.5,
      faces: [{ x: 0.3, y: 0.2, width: 0.4, height: 0.2 }],
      captionCenterY: 0.75,
    },
  ]);
  expect(sent.context.momentFrames.description).toContain(
    "stills of the edited video",
  );
});

it("sends no images and no stills section on a turn without them", async () => {
  vi.mocked(callSceneModel).mockClear();
  vi.mocked(callSceneModel).mockResolvedValue({
    content: '{"message":"Hi.","actions":[]}',
  });
  await planChirpy({ ...bulkInput });
  const request = vi.mocked(callSceneModel).mock.calls[0][0];
  expect(request.images).toEqual([]);
  expect(JSON.parse(request.user).context.momentFrames).toBeUndefined();
});

const bulkInput: PlanInput = {
  protocolVersion: 1,
  executionID: "33333333-3333-4333-8333-333333333333",
  projectID: "11111111-1111-4111-8111-111111111111",
  sessionID: "22222222-2222-4222-8222-222222222222",
  revision: 2,
  context: { overlays: [] },
  catalog: [{ id: "editor.overlays.setFrame" }],
  messages: [{ role: "user", content: "make all overlays full screen please" }],
};
const fullFrameReply = {
  message: "Make every overlay full frame.",
  actions: [
    {
      action: "editor.overlays.setFrame",
      arguments: { overlayIDs: [], all: true, fit: "full" },
    },
  ],
};

it("repairs an unsupported action without executing or exposing it", async () => {
  vi.mocked(callSceneModel).mockClear();
  vi.mocked(callSceneModel)
    .mockResolvedValueOnce({
      content: JSON.stringify({
        message: "",
        actions: [{ action: "invented", arguments: {} }],
      }),
    })
    .mockResolvedValueOnce({ content: JSON.stringify(fullFrameReply) });
  expect(await planChirpy(bulkInput)).toEqual(fullFrameReply);
  const calls = vi.mocked(callSceneModel).mock.calls;
  expect(calls).toHaveLength(2);
  expect(calls[1][0].user).toContain("not in this client's catalog");
  expect(calls[1][0].user).not.toContain("invented");
  expect(calls[1][0].timeoutMs).toBeLessThanOrEqual(calls[0][0].timeoutMs);
});

it("fails closed after one unsuccessful repair", async () => {
  vi.mocked(callSceneModel).mockClear();
  vi.mocked(callSceneModel).mockResolvedValue({
    content: JSON.stringify({
      ...fullFrameReply,
      actions: [
        {
          action: "editor.overlays.setFrame",
          arguments: { overlayIDs: [], all: true, fit: "full screen" },
        },
      ],
    }),
  });
  await expect(planChirpy(bulkInput)).rejects.toThrow("invalid_action_plan");
  expect(callSceneModel).toHaveBeenCalledTimes(2);
  expect(vi.mocked(callSceneModel).mock.calls[1][0].user).toContain(
    "Arguments for editor.overlays.setFrame",
  );
});

it("does not retry provider failures as a schema repair", async () => {
  vi.mocked(callSceneModel).mockClear();
  vi.mocked(callSceneModel).mockRejectedValue(new Error("timeout"));
  await expect(planChirpy(bulkInput)).rejects.toThrow("timeout");
  expect(callSceneModel).toHaveBeenCalledTimes(1);
});

it("sends the catalog ahead of the turn, identical across turns, so it can be cached", async () => {
  vi.mocked(callSceneModel).mockClear();
  vi.mocked(callSceneModel).mockResolvedValue({
    content: JSON.stringify(fullFrameReply),
  });
  await planChirpy(bulkInput);
  await planChirpy({
    ...bulkInput,
    executionID: "44444444-4444-4444-8444-444444444444",
    revision: 3,
    context: { overlays: [], playhead: 4.2 },
    messages: [
      ...bulkInput.messages,
      { role: "assistant", content: "Done." },
      { role: "user", content: "now undo that" },
    ],
  });
  const [first, second] = vi
    .mocked(callSceneModel)
    .mock.calls.map(([request]) => request);
  expect(first.reference).toContain("editor.overlays.setFrame");
  expect(first.user).not.toContain('"catalog"');
  expect(first.user).not.toContain('"definitions"');
  expect(second.reference).toBe(first.reference);
  expect(second.promptCacheKey).toBe(first.promptCacheKey);
  expect(second.user).not.toBe(first.user);
});

it("tries once more when the provider answered nothing, but not after a timeout", async () => {
  vi.mocked(callSceneModel).mockReset();
  vi.mocked(callSceneModel)
    .mockRejectedValueOnce(new Error("empty_answer"))
    .mockResolvedValueOnce({ content: JSON.stringify(fullFrameReply) });
  await expect(planChirpy(bulkInput)).resolves.toEqual(fullFrameReply);
  expect(callSceneModel).toHaveBeenCalledTimes(2);

  vi.mocked(callSceneModel).mockReset();
  vi.mocked(callSceneModel).mockRejectedValueOnce(new Error("timeout"));
  await expect(planChirpy(bulkInput)).rejects.toThrow("timeout");
  expect(callSceneModel).toHaveBeenCalledTimes(1);
});
