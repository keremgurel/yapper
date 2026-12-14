import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { callSceneModel } from "@/lib/studio/scene/scene-model-call";
import { OutboundHttpError } from "@/lib/http/outbound";
import { COMPOSE_DEADLINE_MS, composeBlock } from "./compose-block";

vi.mock("@/lib/studio/scene/scene-model-call", () => ({
  callSceneModel: vi.fn(),
}));
vi.mock("./base-source", () => ({
  baseSource: vi.fn(async () => "export default function Bar() {}"),
}));

const source = readFileSync(
  join(__dirname, "fixtures/written-block.tsx"),
  "utf8",
);
const spec = {
  name: "Bar",
  summary: "A solid bar with a title.",
  durationS: 3,
  options: [
    {
      id: "color",
      label: "Colour",
      help: "",
      kind: "color",
      default: "#FF0000",
    },
    {
      id: "centerY",
      label: "Height",
      help: "",
      kind: "number",
      default: 960,
      min: 300,
      max: 1600,
    },
  ],
  content: [
    {
      id: "title",
      label: "Title",
      help: "",
      kind: "text",
      default: "",
      maxLength: 40,
    },
  ],
  sampleContent: { title: "Course" },
};
const good = { content: JSON.stringify({ ...spec, source }) };
const timeout = () =>
  new OutboundHttpError("timeout", { cause: new Error("timed out") });
const input = { brief: "a bar", baseStyleID: "cards.versus" };

describe("composeBlock", () => {
  beforeEach(() => vi.mocked(callSceneModel).mockReset());

  it("gives the first try most of the deadline", async () => {
    vi.mocked(callSceneModel).mockResolvedValueOnce(good);
    const result = await composeBlock(input);
    expect(result.ok).toBe(true);
    const call = vi.mocked(callSceneModel).mock.calls[0][0];
    expect(call.timeoutMs).toBeGreaterThan(120_000);
    expect(call.timeoutMs).toBeLessThan(COMPOSE_DEADLINE_MS);
  });

  it("turns running out of time into a refusal that says so", async () => {
    vi.mocked(callSceneModel).mockRejectedValueOnce(timeout());
    const result = await composeBlock(input);
    expect(result).toEqual({
      ok: false,
      problems: [expect.stringContaining("took too long")],
    });
  });

  it("repairs a refused block while there is time, with what is left", async () => {
    let clock = 0;
    vi.mocked(callSceneModel).mockImplementationOnce(async () => {
      clock += 100_000;
      return { content: JSON.stringify({ ...spec, source: "nope" }) };
    });
    vi.mocked(callSceneModel).mockResolvedValueOnce(good);
    const result = await composeBlock(input, undefined, () => clock);
    expect(result.ok).toBe(true);
    const repair = vi.mocked(callSceneModel).mock.calls[1][0];
    expect(repair.timeoutMs).toBe(COMPOSE_DEADLINE_MS - 100_000);
    expect(repair.user).toContain("nope");
  });

  it("skips the repair when too little time is left", async () => {
    let clock = 0;
    vi.mocked(callSceneModel).mockImplementationOnce(async () => {
      clock += COMPOSE_DEADLINE_MS - 10_000;
      return { content: JSON.stringify({ ...spec, source: "nope" }) };
    });
    const result = await composeBlock(input, undefined, () => clock);
    expect(result.ok).toBe(false);
    expect(callSceneModel).toHaveBeenCalledTimes(1);
  });

  it("lets a cancelled request stay cancelled", async () => {
    const controller = new AbortController();
    controller.abort();
    vi.mocked(callSceneModel).mockRejectedValueOnce(timeout());
    await expect(composeBlock(input, controller.signal)).rejects.toThrow();
  });
});
