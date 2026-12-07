import { describe, expect, it } from "vitest";
import { cardRect, watcherPlaces } from "./crowd-layout";
import {
  drift,
  gatherAt,
  typingSchedule,
  typingState,
  watcherAt,
} from "./crowd-motion";
import { parseNames, parseSpot } from "./parse-crowd";

const rect = cardRect({ x: 50, y: 72 }, 0);
const places = watcherPlaces(rect);

describe("the cursor crowd", () => {
  it("types from frame 48 at 1.6 to 2.4 frames a letter, longer after a space", () => {
    const at = typingSchedule("ab cd");
    expect(at[0]).toBe(48);
    const gaps = at.slice(1).map((t, i) => t - at[i]);
    expect(gaps[0]).toBeGreaterThanOrEqual(1.6);
    expect(gaps[0]).toBeLessThanOrEqual(2.4);
    expect(gaps[2]).toBeGreaterThanOrEqual(2.5);
  });

  it("shows every letter and the done status once typing ends", () => {
    const at = typingSchedule("Okay, this hook is the one");
    const end = at[at.length - 1];
    expect(end).toBeLessThan(110);
    const late = typingState(end + 12, at);
    expect(late.typed).toBe(at.length);
    expect(late.done).toBeCloseTo(1, 2);
    expect(typingState(30, at).typed).toBe(0);
  });

  it("starts each watcher off screen and gathers it by frame 126", () => {
    const [x0] = watcherAt(0, 0, places[0]);
    expect(x0).toBeLessThan(0);
    expect(gatherAt(97)).toBe(0);
    expect(gatherAt(126)).toBe(1);
    const [x, y] = watcherAt(140, 2, places[2]);
    const [dx, dy] = drift(140, 3.1);
    expect(x).toBeCloseTo(places[2].gather[0] + dx * 0.25);
    expect(y).toBeCloseTo(places[2].gather[1] + dy * 0.25);
  });

  it("keeps the crowd under the face with the default spot", () => {
    for (const p of places) {
      expect(p.home[1]).toBeGreaterThan(1000);
      expect(p.gather[1]).toBeGreaterThan(1050);
    }
    expect(rect.top).toBeGreaterThan(1150);
  });

  it("reads names and the gather spot with fallbacks", () => {
    expect(parseNames("  \n")).toHaveLength(5);
    expect(parseNames("A\nB\nC\nD\nE\nF")).toEqual(["A", "B", "C", "D", "E"]);
    expect(parseSpot("30, 80")).toEqual({ x: 30, y: 80 });
    expect(parseSpot("nope")).toEqual({ x: 50, y: 72 });
  });
});
