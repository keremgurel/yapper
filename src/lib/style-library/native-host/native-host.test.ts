import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  bundleHostScript,
  HOST_CATALOG,
  HOST_DIR,
  HOST_PAGE,
  hostPage,
} from "./build-host";
import { HOSTED_BLOCK_IDS, hostedBlockCatalog } from "./hosted-blocks";

/**
 * The web view host page and the list of blocks it draws, as the Mac app
 * bundles them. Regenerate both after changing a hosted block:
 *
 *   UPDATE_NATIVE_STYLES=1 npx vitest run src/lib/style-library/native-host
 */
describe("native style host", () => {
  it("lists the hosted blocks the Mac app bundles", () => {
    const fresh = hostedBlockCatalog();
    if (process.env.UPDATE_NATIVE_STYLES) {
      mkdirSync(HOST_DIR, { recursive: true });
      writeFileSync(HOST_CATALOG, `${JSON.stringify(fresh, null, 2)}\n`);
    }
    expect(JSON.parse(readFileSync(HOST_CATALOG, "utf8"))).toEqual(fresh);
  });

  it("bundles the page the Mac app loads", async () => {
    const page = hostPage(await bundleHostScript());
    if (process.env.UPDATE_NATIVE_STYLES) {
      mkdirSync(HOST_DIR, { recursive: true });
      writeFileSync(HOST_PAGE, page);
    }
    expect(
      readFileSync(HOST_PAGE, "utf8") === page,
      "style-host.html is out of date",
    ).toBe(true);
  }, 30_000);

  it("hosts only transparent overlays with every text field described", () => {
    const catalog = hostedBlockCatalog();
    expect(catalog.blocks.map((block) => block.id)).toEqual([
      ...HOSTED_BLOCK_IDS,
    ]);
    const stack = catalog.blocks.find(
      (block) => block.id === "cards.card-stack",
    );
    expect(stack?.content.map((field) => field.id)).toEqual(["cards", "title"]);
    expect(
      stack?.options.find((field) => field.id === "surface")?.choices,
    ).toHaveLength(2);
    expect(stack?.sampleContent.cards).toContain("Script");
  });

  it("loads nothing from outside the page", () => {
    const page = hostPage("void 0");
    expect(page).toContain("default-src 'none'");
    expect(page).not.toMatch(/<script[^>]+src=/);
    expect(page).not.toMatch(/<link/);
  });
});
