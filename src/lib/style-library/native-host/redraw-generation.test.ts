import { describe, expect, it } from "vitest";
import { keyedForRedraw, nextRedraw } from "./redraw-generation";

describe("redraw generation", () => {
  it("keeps the drawing while time moves forward", () => {
    let state = nextRedraw(undefined, 0);
    for (const time of [0.03, 0.9, 1.9, 4.4]) state = nextRedraw(state, time);
    expect(state.generation).toBe(0);
  });

  it("draws again from nothing when time goes back", () => {
    const late = nextRedraw(nextRedraw(undefined, 0), 3.9);
    const back = nextRedraw(late, 0.9);
    expect(back.generation).toBe(1);
    expect(nextRedraw(back, 1.9).generation).toBe(1);
  });

  it("ignores a rounding step back", () => {
    expect(nextRedraw({ time: 1, generation: 2 }, 0.995).generation).toBe(2);
  });
});

describe("keyed for redraw", () => {
  it("gives a block a new key after a seek back, and keeps it otherwise", () => {
    const states = new Map();
    const at = (time: number) =>
      keyedForRedraw([{ key: "stack", time }], states)[0].key;
    expect([at(0), at(2), at(3.9), at(0.9), at(1.9)]).toEqual([
      "stack:0",
      "stack:0",
      "stack:0",
      "stack:1",
      "stack:1",
    ]);
  });
});
