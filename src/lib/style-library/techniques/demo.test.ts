import { describe, expect, it } from "vitest";
import { afterOrder, parseDemoScript } from "./demo";

describe("parseDemoScript", () => {
  it("reads spans, word marks, pauses and chapters", () => {
    const words = parseDemoScript(
      "#1 Smaller pot# {Um, so} I spend *90* minutes |1.2>0.3| on !$5.25! ^coffee [the end.]",
    );
    expect(words.map((word) => word.text)).toEqual([
      "Um,",
      "so",
      "I",
      "spend",
      "90",
      "minutes",
      "on",
      "$5.25",
      "coffee",
      "the",
      "end.",
    ]);
    expect(words[0]).toMatchObject({ cut: true, chapter: "1 Smaller pot" });
    expect(words[1].cut).toBe(true);
    expect(words[2].cut).toBe(false);
    expect(words[2].chapter).toBeUndefined();
    expect(words[4].punch).toBe(true);
    expect(words[5].pause).toEqual([1.2, 0.3]);
    expect(words[7].accent).toBe(true);
    expect(words[8].sound).toBe(true);
    expect(words.slice(9).every((word) => word.moved)).toBe(true);
  });

  it("refuses an unclosed span or a pause with nothing before it", () => {
    expect(() => parseDemoScript("{never closed")).toThrow(/Unclosed/);
    expect(() => parseDemoScript("|1>0| hello")).toThrow(/cannot open/);
  });

  it("puts the moved line first and drops cut words after the edit", () => {
    const after = afterOrder(parseDemoScript("{Hi.} I tried it. [It worked.]"));
    expect(after.map((word) => word.text)).toEqual([
      "It",
      "worked.",
      "I",
      "tried",
      "it.",
    ]);
  });
});
