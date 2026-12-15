import assert from "node:assert/strict";
import { build } from "esbuild";
import { withBrowser } from "./browser.mjs";

// Bundle in memory, separate from the Next app, its middleware and .env files.
const { outputFiles } = await build({
  entryPoints: ["scripts/qa/fixture.jsx"],
  bundle: true,
  write: false,
  jsx: "automatic",
  define: { "process.env": "{}", "process.env.NODE_ENV": '"production"' },
  loader: { ".css": "empty" },
});

await withBrowser(async (page) => {
  const errors = [];
  page.on("pageerror", (error) => {
    errors.push(error);
    console.error(error.message);
  });
  await page.route("**/*", (route) => route.abort());
  const mount = async () => {
    await page.route("https://qa.invalid/", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: '<!doctype html><div id="root"></div><output></output>',
      }),
    );
    await page.goto("https://qa.invalid/");
    await page.addScriptTag({ content: outputFiles[0].text });
  };
  await mount();
  const field = page.getByRole("textbox", { name: "Capture an idea" });
  const save = page.getByRole("button", { name: "Add to Ideas" });
  await field.fill("  A local draft  ");
  await save.click();
  await page.getByText(/draft is still here/).waitFor();
  assert.equal((await field.inputValue()).trim(), "A local draft");
  await save.click();
  await page.getByRole("link", { name: "Open Ideas" }).waitFor();
  assert.equal(await field.inputValue(), "");
  assert.equal(await page.locator("output").textContent(), "A local draft");
  assert.deepEqual(errors, []);
  console.log(
    "PASS local browser fixture: idea draft recovery and retry. No Clerk or backend exercised.",
  );
});
