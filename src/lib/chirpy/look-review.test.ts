import { describe, expect, it, vi } from "vitest";
import { callSceneModel } from "@/lib/studio/scene/scene-model-call";
import {
  LOOK_REVIEW_SYSTEM,
  parseLookReviewInput,
  parseLookReviewReply,
  reviewLook,
  type LookReviewInput,
} from "./look-review";

vi.mock("@/lib/studio/scene/scene-model-call", () => ({
  callSceneModel: vi.fn(),
}));

const overlayID = "44444444-4444-4444-8444-444444444444";
const input: LookReviewInput = {
  protocolVersion: 1,
  executionID: "33333333-3333-4333-8333-333333333333",
  request: "Use /versus when I say “Consistency beats perfection” (0:06).",
  round: 1,
  blocks: [
    {
      overlayID,
      recipe: {
        id: "versus",
        name: "Versus",
        summary: "For comparing two options",
      },
      content: {
        leftTitle: "Consistency",
        rightTitle: "Perfection",
        winner: "left",
      },
      options: { centerY: 1400 },
      words: "Consistency beats perfection.",
      stills: [
        { at: 6.2, jpeg: "/9j/AA==" },
        { at: 6.8, jpeg: "/9j/BB==" },
        { at: 7.4, jpeg: "/9j/CC==" },
      ],
    },
  ],
};

describe("look before it lands", () => {
  it("accepts a bounded review request and nothing else", () => {
    expect(parseLookReviewInput(input)).toEqual(input);
    const block = input.blocks[0];
    for (const bad of [
      { ...input, protocolVersion: 2 },
      { ...input, round: 3 },
      { ...input, blocks: [] },
      { ...input, blocks: Array(5).fill(block) },
      { ...input, blocks: [{ ...block, overlayID: "nope" }] },
      { ...input, blocks: [{ ...block, stills: [] }] },
      {
        ...input,
        blocks: [{ ...block, stills: Array(4).fill(block.stills[0]) }],
      },
      {
        ...input,
        blocks: [{ ...block, stills: [{ at: 1, jpeg: "iVBORw0KGgo=" }] }],
      },
      { ...input, request: "x".repeat(7_000) },
    ])
      expect(parseLookReviewInput(bad)).toBeNull();
  });

  it("reads a fix, and turns a fix with nothing to change into a failure", () => {
    expect(
      parseLookReviewReply(
        {
          blocks: [
            {
              overlayID,
              verdict: "fix",
              problems: ["The cards cover her face."],
              options: [{ field: "centerY", value: 480 }],
            },
          ],
        },
        input,
      ),
    ).toEqual([
      {
        overlayID,
        verdict: "fix",
        problems: ["The cards cover her face."],
        content: undefined,
        options: [{ field: "centerY", value: "480" }],
      },
    ]);
    expect(
      parseLookReviewReply(
        { blocks: [{ overlayID, verdict: "fix", problems: ["Clipped."] }] },
        input,
      ),
    ).toEqual([{ overlayID, verdict: "fail", problems: ["Clipped."] }]);
  });

  it("lets a block the reviewer did not answer for pass", () => {
    expect(parseLookReviewReply({ blocks: [] }, input)).toEqual([
      { overlayID, verdict: "pass", problems: [] },
    ]);
    expect(parseLookReviewReply("garbage", input)[0].verdict).toBe("pass");
  });

  it("sends every still at high detail and none of the base64 as text", async () => {
    vi.mocked(callSceneModel).mockResolvedValue({
      content: JSON.stringify({
        blocks: [{ overlayID, verdict: "pass", problems: [] }],
      }),
    });
    const verdicts = await reviewLook(input);
    expect(verdicts).toEqual([{ overlayID, verdict: "pass", problems: [] }]);
    const call = vi.mocked(callSceneModel).mock.calls[0][0];
    expect(call.images).toEqual([
      { jpeg: "/9j/AA==", detail: "high" },
      { jpeg: "/9j/BB==", detail: "high" },
      { jpeg: "/9j/CC==", detail: "high" },
    ]);
    expect(call.user).not.toContain("/9j/");
    expect(JSON.parse(call.user).blocks[0].stills).toEqual([
      { at: 6.2 },
      { at: 6.8 },
      { at: 7.4 },
    ]);
  });

  it("tells the model which fields were cut, are empty or show the sample", async () => {
    vi.mocked(callSceneModel).mockResolvedValue({
      content: JSON.stringify({ blocks: [] }),
    });
    const flagged = {
      ...input,
      blocks: [
        {
          ...input.blocks[0],
          textLimits: { line: 60 },
          cut: ["line"],
          showsSample: false,
          emptyFields: ["subline"],
        },
      ],
    };
    expect(parseLookReviewInput(flagged)).not.toBeNull();
    await reviewLook(flagged);
    const sent = JSON.parse(
      vi.mocked(callSceneModel).mock.calls.at(-1)![0].user,
    ).blocks[0];
    expect(sent).toMatchObject({
      textLimits: { line: 60 },
      cut: ["line"],
      emptyFields: ["subline"],
    });
    expect(LOOK_REVIEW_SYSTEM).toContain("cut lists fields");
    expect(LOOK_REVIEW_SYSTEM).toContain("showsSample");
  });
});
