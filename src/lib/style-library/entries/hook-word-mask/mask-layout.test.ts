import { describe, expect, it } from "vitest";
import { wordSize } from "./mask-layout";

describe("word mask size", () => {
  it("caps a short word and shrinks a long one to fit the frame", () => {
    expect(wordSize("Grit")).toBe(270);
    expect(wordSize("Compound") * 8 * 0.62).toBeLessThanOrEqual(885);
  });
});
