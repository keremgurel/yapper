import { describe, expect, it } from "vitest";
import { CATALOG, IDS, STAT_ROLL, context } from "../test-fixtures";
import { checkAct } from "./act-check";
import { actionIndex, describeActions, findActions } from "./catalog";
import { PLACEABLE_BLOCKS } from "./recipe-catalog";
import { describeRecipes, findRecipes } from "./recipes";
import { readTimeline, readProject } from "./project";
import { readTranscript, spokenSentences } from "./transcript";

describe("readTranscript", () => {
  it("splits kept speech into timed sentences", () => {
    expect(spokenSentences(context()).map((s) => s.text)).toEqual([
      "I tracked every coffee.",
      "412 coffees.",
      "Then I bought a grinder.",
    ]);
    expect(readTranscript(context(), { from: 3.8 }, 1000)).toBe(
      "[4.00-5.20] Then I bought a grinder.",
    );
  });

  it("gives numbered words for a word range", () => {
    const text = readTranscript(context(), { firstWord: 4, lastWord: 6 }, 1000);
    expect(text).toContain("[4:um]");
    expect(text).toContain("5:412");
  });

  it("falls back to numbered words without word times", () => {
    expect(readTranscript(context({ speech: undefined }), {}, 1000)).toMatch(
      /^No word times/,
    );
  });

  it("clips long answers", () => {
    expect(readTranscript(context(), {}, 30).length).toBeLessThan(120);
  });
});

describe("project reads", () => {
  it("filters the timeline by kind and stretch", () => {
    const text = readTimeline(context(), { kinds: ["caption"] }, 4000);
    expect(text).toContain("I tracked every");
    expect(text).not.toContain("take.mp4");
  });

  it("returns named sections", () => {
    const text = readProject(
      context({ captionStyle: { preset: "bold" } }),
      ["captionStyle"],
      4000,
    );
    expect(text).toContain("bold");
  });
});

describe("action catalog", () => {
  it("indexes every advertised action in one line each", () => {
    const index = actionIndex(CATALOG);
    expect(index.split("\n").length).toBe(CATALOG.length);
    expect(index).toContain("editor.styles.placeBlock");
  });

  it("finds actions by words and describes their parameters", () => {
    expect(findActions(CATALOG, "cut words")).toContain("setWordRangesKept");
    const described = JSON.parse(
      describeActions(CATALOG, ["editor.styles.placeBlock", "nope.nothing"]),
    );
    expect(JSON.stringify(described)).toContain("styleID");
    expect(JSON.stringify(described)).toContain("nope.nothing");
  });
});

describe("recipes", () => {
  it("lists every placeable block and layout with no query", () => {
    const lines = findRecipes().split("\n");
    expect(lines.length).toBeGreaterThanOrEqual(PLACEABLE_BLOCKS.length);
  });

  it("describes a block with its fields and limits", () => {
    const [stat] = JSON.parse(describeRecipes(["cards.stat-roll"]));
    expect(stat.action).toBe("editor.styles.placeBlock");
    expect(
      stat.fields.find((f: { id: string }) => f.id === "number").maxLength,
    ).toBe(10);
    expect(JSON.parse(describeRecipes(["no.such"]))[0].notFound).toBe(true);
  });
});

describe("checkAct", () => {
  it("passes a valid block placement", () => {
    expect(checkAct([STAT_ROLL], CATALOG, context())).toMatchObject({
      ok: true,
      problems: [],
    });
  });

  it("refuses unknown actions, bad arguments and invented ids", () => {
    const result = checkAct(
      [
        { action: "editor.made.up", arguments: {} },
        {
          action: "editor.styles.placeBlock",
          arguments: { styleID: "cards.stat-roll" },
        },
        {
          action: "editor.styles.setBlock",
          arguments: { overlayID: IDS.block },
        },
      ],
      CATALOG,
      context(),
    );
    expect(result.ok).toBe(false);
    expect(result.problems.join("\n")).toMatch(
      /not an action this Mac can run/,
    );
    expect(result.problems.join("\n")).toMatch(/do not match its schema/);
    expect(result.problems.join("\n")).toMatch(/is not an id in the project/);
  });

  it("refuses a field the block does not have", () => {
    const call = structuredClone(STAT_ROLL);
    call.arguments.content = [{ field: "headline", value: "Hi" }];
    expect(checkAct([call], CATALOG, context()).problems.join()).toMatch(
      /has no field headline/,
    );
  });

  it("notes a block placed with no content", () => {
    const call = structuredClone(STAT_ROLL);
    call.arguments.content = [];
    expect(checkAct([call], CATALOG, context()).notes.join()).toMatch(
      /sample words/,
    );
  });

  it("checks setBlock text against the placed block's style", () => {
    const placed = context({
      hostedBlocks: [{ overlayID: IDS.block, styleID: "cards.stat-roll" }],
    });
    const result = checkAct(
      [
        {
          action: "editor.styles.setBlock",
          arguments: {
            overlayID: IDS.block,
            content: [{ field: "number", value: "4,120,000,000" }],
          },
        },
      ],
      CATALOG,
      placed,
    );
    expect(result.problems.join()).toMatch(/fits 10 characters; that was 13/);
  });

  it("keeps a workflow alone", () => {
    const workflow = CATALOG.find((a) => a.id.startsWith("app."));
    if (!workflow) return;
    const result = checkAct(
      [
        { action: workflow.id, arguments: {} },
        { action: workflow.id, arguments: {} },
      ],
      CATALOG,
      context(),
    );
    expect(result.problems.join()).toMatch(/must run alone/);
  });
});
