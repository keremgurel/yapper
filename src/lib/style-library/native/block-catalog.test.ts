import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { nativeBlockCatalog } from "./block-catalog";

/**
 * The animated recipes the Mac app lists. Regenerate after adding or
 * changing a recipe block:
 *
 *   UPDATE_NATIVE_STYLES=1 npx vitest run src/lib/style-library/native
 */
const BUNDLED = join(
  process.cwd(),
  "native-macos/Sources/YapperNative/Resources/StyleTemplates/recipes.json",
);

describe("native block catalog", () => {
  it("matches the file bundled with the Mac app", () => {
    const fresh = nativeBlockCatalog();
    if (process.env.UPDATE_NATIVE_STYLES) {
      writeFileSync(BUNDLED, `${JSON.stringify(fresh, null, 2)}\n`);
    }
    expect(JSON.parse(readFileSync(BUNDLED, "utf8"))).toEqual(fresh);
  });

  it("lists only recipes, each with its settings by name", () => {
    const { blocks } = nativeBlockCatalog();
    expect(blocks.map((block) => block.id)).not.toContain(
      "captions.plain-white",
    );
    const stack = blocks.find((block) => block.id === "cards.card-stack");
    expect(stack?.shelf).toBe("cards");
    expect(stack?.options.map((option) => option.id)).toContain("accent");
    expect(stack?.content.map((slot) => slot.id)).toContain("cards");
  });

  it("says where in a video each overlay belongs", () => {
    // Picking an overlay starts a message to Chirpy that names a moment of
    // the creator's video; the cue is how the Mac app finds that moment.
    const overlays = nativeBlockCatalog().blocks.filter(
      (block) => block.shelf !== "captions" && block.shelf !== "backgrounds",
    );
    const without = overlays.filter((block) => !block.cue).map((b) => b.id);
    expect(without).toEqual([]);
    for (const block of overlays) {
      expect(block.cue?.when).not.toMatch(/^(I |when )/i);
    }
  });
});
