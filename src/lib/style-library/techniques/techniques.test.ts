import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseDemoScript } from "./demo";
import { techniqueSlashName } from "./format";
import { TECHNIQUES, techniqueByID } from "./registry";

const RESOURCES = join(
  process.cwd(),
  "native-macos/Sources/YapperNative/Resources/StyleTemplates",
);
const contract = JSON.parse(
  readFileSync(join(process.cwd(), "protocol/app-actions.schema.json"), "utf8"),
) as {
  "x-actions": { id: string; runtime: string; effect: string }[];
};
const ACTIONS = new Map(
  contract["x-actions"].map((action) => [action.id, action]),
);

/** Every other name `/` can type in Chirpy: recipe blocks and layouts. */
const otherSlashNames = () => {
  const recipes = JSON.parse(
    readFileSync(join(RESOURCES, "recipes.json"), "utf8"),
  ) as {
    blocks: { id: string }[];
  };
  const templates = JSON.parse(
    readFileSync(join(RESOURCES, "templates.json"), "utf8"),
  ) as {
    templates: { id: string }[];
  };
  return new Set([
    ...recipes.blocks.map((block) => block.id.split(".").at(-1)!),
    ...templates.templates.map((template) => template.id),
  ]);
};

describe("techniques", () => {
  it("have unique ids and slash names no look already uses", () => {
    const names = TECHNIQUES.map(techniqueSlashName);
    expect(new Set(names).size).toBe(names.length);
    const taken = otherSlashNames();
    expect(names.filter((name) => taken.has(name))).toEqual([]);
    for (const name of names) expect(name).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it("are made only of editor actions in the action catalog", () => {
    for (const technique of TECHNIQUES) {
      for (const step of technique.steps) {
        expect(step.actions.length, technique.id).toBeGreaterThan(0);
        for (const id of step.actions) {
          const action = ACTIONS.get(id);
          expect(action, `${technique.id} uses ${id}`).toBeDefined();
          // Techniques edit the open project in the Mac app. Workflows run
          // alone and generation costs credits, so neither is a step.
          expect(action?.runtime, id).toBe("client");
          expect(action?.effect, id).toBe("reversibleEdit");
        }
        // An action named in the words of a step is one the step lists.
        for (const named of step.do.match(/editor\.[a-zA-Z.]+[a-zA-Z]/g) ?? [])
          expect(step.actions, `${technique.id}: ${named}`).toContain(named);
      }
    }
  });

  it("give a reason for every rule and say what must never happen", () => {
    for (const technique of TECHNIQUES) {
      expect(technique.rules.length, technique.id).toBeGreaterThanOrEqual(3);
      for (const rule of technique.rules)
        expect(rule.why.length).toBeGreaterThan(20);
      expect(technique.never.length).toBeGreaterThanOrEqual(2);
      expect(technique.read.length).toBeGreaterThan(0);
      expect(technique.summary.length).toBeLessThanOrEqual(120);
    }
  });

  it("take two plans exactly when a step waits for the clips a split makes", () => {
    for (const technique of TECHNIQUES) {
      const waits = technique.steps.some((step) =>
        step.do.startsWith("Next plan"),
      );
      expect(technique.plans === 2, technique.id).toBe(waits);
    }
  });

  it("only point at techniques that exist", () => {
    for (const technique of TECHNIQUES) {
      const text = JSON.stringify(technique);
      for (const [, name] of text.matchAll(/\s\/([a-z]+(?:-[a-z]+)+)/g))
        expect(
          techniqueByID(name),
          `${technique.id} names /${name}`,
        ).toBeDefined();
    }
  });

  it("each show a change in their loop", () => {
    for (const technique of TECHNIQUES) {
      const words = parseDemoScript(technique.demo.script);
      const changes = words.some(
        (word) =>
          word.cut ||
          word.moved ||
          word.fast ||
          word.cutaway ||
          word.punch ||
          word.accent ||
          word.sound ||
          word.chapter ||
          (word.pause && word.pause[0] !== word.pause[1]),
      );
      const extra =
        technique.demo.hook ||
        technique.demo.reframe ||
        technique.demo.loopInto;
      expect(changes || Boolean(extra), technique.id).toBe(true);
    }
  });

  it("write no em or en dashes in anything a person reads", () => {
    expect(JSON.stringify(TECHNIQUES)).not.toMatch(/[–—]/);
  });
});
