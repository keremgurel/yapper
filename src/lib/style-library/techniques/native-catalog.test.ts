import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { nativeTechniqueCatalog } from "./native-catalog";

/**
 * The techniques the Mac app lists and tells Chirpy about. Regenerate after
 * adding or changing one:
 *
 *   UPDATE_NATIVE_STYLES=1 npx vitest run src/lib/style-library/techniques
 */
const BUNDLED = join(
  process.cwd(),
  "native-macos/Sources/YapperNative/Resources/StyleTemplates/techniques.json",
);

describe("native technique catalog", () => {
  it("matches the file bundled with the Mac app", () => {
    const fresh = nativeTechniqueCatalog();
    if (process.env.UPDATE_NATIVE_STYLES) {
      writeFileSync(BUNDLED, `${JSON.stringify(fresh, null, 2)}\n`);
    }
    expect(JSON.parse(readFileSync(BUNDLED, "utf8"))).toEqual(fresh);
  });

  it("leaves the demo out and names each technique by its slash", () => {
    const [first] = nativeTechniqueCatalog().techniques;
    expect(first).not.toHaveProperty("demo");
    expect(first.slashName).toBe(first.id.replace("techniques.", ""));
  });
});
