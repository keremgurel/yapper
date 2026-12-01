import { describe, expect, it } from "vitest";
import { nativeStyleCatalog } from "./compile-template";
import { MAX_VARIANTS } from "./compile-choices";

const catalog = nativeStyleCatalog();
const plan = (id: string) => {
  const found = catalog.templates.find((template) => template.id === id);
  if (!found) throw new Error(`${id} is missing`);
  return found;
};
const optionIDs = (id: string) => (plan(id).options ?? []).map((o) => o.id);

describe("switches offered before a look is applied", () => {
  it("offers the face cam's corner, shape and backdrop", () => {
    expect(optionIDs("face-cam")).toEqual(["backdrop", "corner", "shape"]);
    expect(plan("face-cam").variants).toHaveLength(3 * 4 * 2);
  });

  it("moves the speaker to the corner asked for", () => {
    const variant = plan("face-cam").variants?.find(
      (v) => v.values.corner === "topLeft" && v.values.shape === "card",
    );
    if (variant?.layout.kind !== "boxes") throw new Error("not boxes");
    expect(variant.layout.take.x).toBeLessThan(0.1);
    expect(variant.layout.take.y).toBeLessThan(0.2);
  });

  it("keeps what makes a look itself", () => {
    // Face bubble is the face cam in a circle in the bottom left.
    expect(optionIDs("face-bubble")).toEqual(["backdrop"]);
    expect(optionIDs("you-on-top")).not.toContain("cameraSide");
  });

  it("leaves out a value the editor would draw as something else", () => {
    // The blurred take is a flat colour on a card layout for now.
    const backdrop = plan("speaker-below").options?.find(
      (o) => o.id === "backdrop",
    );
    expect(backdrop?.choices.map((c) => c.value) ?? []).not.toContain(
      "frosted",
    );
  });

  it("offers nothing on a look with nothing to switch", () => {
    expect(plan("talking-head").options).toBeUndefined();
  });

  it("has the default among the choices and a variant for every combination", () => {
    for (const template of catalog.templates) {
      const options = template.options ?? [];
      if (options.length === 0) continue;
      const count = options.reduce((n, o) => n * o.choices.length, 1);
      expect(count).toBeLessThanOrEqual(MAX_VARIANTS);
      expect(template.variants).toHaveLength(count);
      for (const option of options) {
        expect(option.choices.map((c) => c.value)).toContain(option.default);
      }
      const defaults = Object.fromEntries(
        options.map((o) => [o.id, o.default]),
      );
      const initial = template.variants?.find((v) =>
        options.every((o) => v.values[o.id] === defaults[o.id]),
      );
      expect(initial?.layout, template.id).toEqual(template.layout);
    }
  });
});
