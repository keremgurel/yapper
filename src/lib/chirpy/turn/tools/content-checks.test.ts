import { describe, expect, it } from "vitest";
import { checkRepeats } from "./act-repeats";
import { checkBlockContent } from "./block-content";
import { blockSpec } from "./recipe-catalog";
import { numbersIn, spokenNumbers } from "./spoken-numbers";

const SPEECH = [
  "I tracked every coffee for a whole year. 412 coffees. $2,163.",
  "So in January I bought a $40 grinder. Since then I've bought 19 coffees in three months.",
  "At home I train four times a week, up from twenty five minutes and two hundred and twelve reps.",
];
const env = (request = "Use /flyline on “Since then”.") => ({
  request,
  spoken: spokenNumbers([...SPEECH, request]),
});
const place = (styleID: string, content: Record<string, string>) => ({
  action: "editor.styles.placeBlock",
  arguments: {
    styleID,
    at: { kind: "phrase", phrase: "Since then" },
    content: Object.entries(content).map(([field, value]) => ({
      field,
      value,
    })),
  },
});
const check = (call: ReturnType<typeof place>, request?: string): string[] => {
  const block = blockSpec(call.arguments.styleID);
  if (!block) throw new Error(`no block ${call.arguments.styleID}`);
  return checkBlockContent(call, block, env(request), "actions[0]");
};

describe("spoken numbers", () => {
  it("reads digits, money, suffixes and number words", () => {
    expect(numbersIn("$2,163 and 61% and 1.5k")).toEqual([
      "2163",
      "61",
      "1500",
    ]);
    const spoken = spokenNumbers(SPEECH);
    for (const n of ["412", "2163", "40", "19", "3", "4", "25", "212"])
      expect(spoken.has(n)).toBe(true);
    expect(spoken.has("5")).toBe(false);
  });
});

describe("checkBlockContent", () => {
  const flyline = {
    fromLabel: "Coffees in a year",
    fromValue: "412",
    toLabel: "In three months",
    toValue: "19",
  };

  it("passes a block that uses the creator's numbers", () => {
    expect(check(place("flyline", flyline))).toEqual([]);
  });

  it("refuses a number the creator never says", () => {
    const problems = check(place("flyline", { ...flyline, toValue: "21" }));
    expect(problems.join()).toMatch(/has 21, which the creator never says/);
  });

  it("refuses a needed field left empty", () => {
    const problems = check(place("flyline", { ...flyline, fromValue: "" }));
    expect(problems.join()).toMatch(/From number \(fromValue\) is empty/);
  });

  it("lets an optional field stay empty", () => {
    expect(
      check(
        place("funnel-merge", {
          sources: "Farmers market\nWaiting list",
          result: "412 coffees",
        }),
      ),
    ).toEqual([]);
  });

  it("refuses an empty block unless asked for it exactly as shown", () => {
    expect(check(place("blinds", { title: "" })).join()).toMatch(
      /draws the preview's sample words/,
    );
    expect(
      check(
        place("blinds", {}),
        "Use /blinds exactly as shown in the preview, sample words and all.",
      ),
    ).toEqual([]);
  });

  it("refuses content when asked for the preview exactly as shown", () => {
    const problems = check(
      place("flyline", flyline),
      "Put /flyline on it exactly like the preview, don't change the words.",
    );
    expect(problems.join()).toMatch(/send content: \[\]/);
  });

  it("skips numbers that are positions, not things said", () => {
    expect(
      check(place("toggle-hero", { segments: "Gym\nHome", endsOn: "2" })),
    ).toEqual([]);
  });
});

describe("checkRepeats", () => {
  const mask = {
    action: "editor.masks.setRegion",
    arguments: { overlayID: "A", regionID: "logo", label: "Logo" },
  };

  it("refuses the same mask region twice", () => {
    const other = structuredClone(mask);
    (other.arguments as Record<string, unknown>).red = 1;
    expect(checkRepeats([mask, other], {}, "").join()).toMatch(
      /repeats actions\[0\] \(the same mask region\)/,
    );
  });

  it("refuses a sound on a moment another call marks", () => {
    const sound = (times: number[]) => ({
      action: "editor.audio.addAt",
      arguments: {
        effectID: "pop",
        at: times.map((time) => ({ kind: "time", time })),
      },
    });
    expect(
      checkRepeats([sound([4.2, 11.8]), sound([4.2])], {}, ""),
    ).toHaveLength(1);
    expect(checkRepeats([sound([4.2]), sound([11.8])], {}, "")).toEqual([]);
  });

  it("refuses a sound an earlier act this turn already added", () => {
    const pop = (time: number) => ({
      action: "editor.audio.addAt",
      arguments: { effectID: "pop", at: [{ kind: "time", time }] },
    });
    expect(checkRepeats([pop(4.2)], {}, "", [pop(4.2)]).join()).toMatch(
      /already applied this turn/,
    );
    expect(checkRepeats([pop(11.8)], {}, "", [pop(4.2)])).toEqual([]);
    const moved = structuredClone(mask);
    (moved.arguments as Record<string, unknown>).rect = { x: 0.5 };
    expect(checkRepeats([moved], {}, "", [mask])).toEqual([]);
  });

  it("runs editor.designOverlays once per turn", () => {
    const design = (instruction: string) => ({
      action: "editor.designOverlays",
      arguments: { instruction },
    });
    expect(
      checkRepeats([design("a chart"), design("a counter")], {}, "").join(),
    ).toMatch(/once per turn/);
    expect(
      checkRepeats([design("a counter")], {}, "", [design("a chart")]).join(),
    ).toMatch(/already applied this turn/);
    expect(checkRepeats([design("a chart")], {}, "")).toEqual([]);
  });

  it("refuses a transcription the project does not need", () => {
    const transcribe = { action: "editor.transcribe", arguments: {} };
    const context = { transcript: [{ mediaID: "M", text: "0:Hi 1:there" }] };
    expect(checkRepeats([transcribe], context, "Fade the logo").join()).toMatch(
      /already has a transcript/,
    );
    expect(checkRepeats([transcribe], context, "Transcribe it again")).toEqual(
      [],
    );
  });
});
