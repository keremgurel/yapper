import { beforeEach, describe, expect, it, vi } from "vitest";
import { callSceneModel } from "@/lib/studio/scene/scene-model-call";
import { draftChirpyLines } from "./draft";
import { parseDraftInput, type DraftInput } from "./input";
import { locateQuote, tokens } from "./quote";
import { parseDraftReply, plainPhrase } from "./reply";

vi.mock("@/lib/studio/scene/scene-model-call", () => ({
  callSceneModel: vi.fn(),
}));

const versus = {
  name: "versus",
  title: "Versus",
  summary: "For comparing two options, like index funds vs stock picking.",
  moment: "comparison",
  when: "compare two options",
  listen: ["vs", "versus"],
  fields: [
    { id: "leftTitle", label: "Left title" },
    { id: "winner", label: "Winner", choices: ["left", "right", "none"] },
  ],
};
const timeline = {
  name: "timeline",
  title: "Timeline",
  summary: "For telling a story in dates.",
  moment: "story",
  when: "tell the story in dates",
  fields: [{ id: "stops", label: "Stops" }],
};
const sentences = [
  { start: 0, text: "Most creators quit in their first month." },
  { start: 3.4, text: "Consistency beats perfection, every single time." },
  { start: 7.9, text: "I post three short videos a week, no matter what." },
];
const input: DraftInput = parseDraftInput({
  looks: [versus, timeline],
  sentences,
  taken: [2, 9, -1, 2.5],
})!;

describe("parseDraftInput", () => {
  it("keeps only taken sentences that exist", () => {
    expect(input.taken).toEqual([2]);
    expect(input.looks.map((look) => look.name)).toEqual([
      "versus",
      "timeline",
    ]);
  });

  it("refuses a request it cannot answer", () => {
    expect(parseDraftInput({ looks: [], sentences })).toBeNull();
    expect(parseDraftInput({ looks: [versus], sentences: [] })).toBeNull();
    expect(parseDraftInput({ looks: [versus, versus], sentences })).toBeNull();
    expect(
      parseDraftInput({
        looks: [{ ...versus, name: "../etc" }],
        sentences,
      }),
    ).toBeNull();
    expect(
      parseDraftInput({ looks: [versus], sentences: [{ text: "hi" }] }),
    ).toBeNull();
  });
});

describe("locateQuote", () => {
  it("matches the creator's words whatever the punctuation", () => {
    expect(tokens("Consistency beats’ perfection,")).toEqual([
      "consistency",
      "beats'",
      "perfection",
    ]);
    expect(locateQuote(sentences, 1, "consistency beats perfection")).toBe(1);
  });

  it("moves a quote the model put on the wrong sentence", () => {
    expect(locateQuote(sentences, 0, "three short videos a week")).toBe(2);
  });

  it("refuses words the creator never said", () => {
    expect(locateQuote(sentences, 1, "consistency always wins")).toBeNull();
    expect(locateQuote(sentences, 1, "")).toBeNull();
  });
});

describe("plainPhrase", () => {
  it("keeps a line of plain words with no em dash or quote marks", () => {
    expect(
      plainPhrase("consistency \u2014 not \u201Cperfection\u201D.", 80),
    ).toBe("consistency, not perfection");
    expect(plainPhrase("   ", 80)).toBeUndefined();
    expect(plainPhrase("one two three four five six", 14)).toBe(
      "one two three",
    );
  });
});

describe("parseDraftReply", () => {
  it("returns a moment, its time and what it shows, in pick order", () => {
    const reply = parseDraftReply(input, {
      looks: [
        {
          name: "timeline",
          fit: false,
          missing: "no dates or steps in time.",
          nearest: { sentence: 0, quote: "in their first month" },
        },
        {
          name: "/versus",
          fit: true,
          sentence: 1,
          quote: "Consistency beats perfection",
          shows: "consistency against perfection, consistency wins.",
        },
      ],
    });
    expect(reply.lines).toEqual([
      {
        name: "versus",
        fit: true,
        sentence: 1,
        start: 3.4,
        quote: "Consistency beats perfection",
        shows: "consistency against perfection, consistency wins",
      },
      {
        name: "timeline",
        fit: false,
        missing: "no dates or steps in time",
        nearest: { sentence: 0, start: 0, quote: "in their first month" },
      },
    ]);
  });

  it("drops a look with invented words or an unknown name", () => {
    const reply = parseDraftReply(input, {
      looks: [
        {
          name: "versus",
          fit: true,
          sentence: 1,
          quote: "quality over quantity",
          shows: "quality against quantity",
        },
        {
          name: "stat-roll",
          fit: true,
          sentence: 2,
          quote: "three",
          shows: "3",
        },
        {
          name: "timeline",
          fit: false,
          missing: "no dates",
          nearest: { quote: "made up" },
        },
      ],
    });
    expect(reply.lines).toEqual([
      { name: "timeline", fit: false, missing: "no dates" },
    ]);
  });

  it("answers nothing for a reply that is not JSON", () => {
    expect(parseDraftReply(input, null)).toEqual({ lines: [] });
  });
});

describe("draftChirpyLines", () => {
  beforeEach(() => {
    vi.mocked(callSceneModel).mockReset();
  });

  it("asks once for every look on the chirpy key and validates the answer", async () => {
    vi.mocked(callSceneModel).mockResolvedValue({
      content:
        'Sure: {"looks":[{"name":"versus","fit":true,"sentence":1,"quote":"Consistency beats perfection","shows":"consistency against perfection"}]}',
    });
    const reply = await draftChirpyLines(input);
    expect(callSceneModel).toHaveBeenCalledTimes(1);
    const call = vi.mocked(callSceneModel).mock.calls[0][0];
    expect(call.keyScope).toBe("chirpy");
    expect(call.user).toContain("Consistency beats perfection");
    expect(call.user).toContain('"taken":[2]');
    expect(reply.lines).toHaveLength(1);
    expect(reply.lines[0]).toMatchObject({ name: "versus", start: 3.4 });
  });

  it("lets a provider failure reach the route", async () => {
    vi.mocked(callSceneModel).mockRejectedValue(new Error("timeout"));
    await expect(draftChirpyLines(input)).rejects.toThrow("timeout");
  });
});
